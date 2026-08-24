import { useState, useEffect, Fragment, useContext } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { useSearchParams } from 'react-router-dom';
import { getDatabase, ref, onValue, onDisconnect, set } from 'firebase/database';
import app from "../firebase/firebase.config";
import { AuthContext } from "../context/AuthProvider";
import { getAuth } from "firebase/auth";

import Chats from "../components/Chat/Chats";
import Sidebar from "../components/Sidebar";
import useWindowSize from '../hooks/useWindowSize'
import Contacts from "../components/Contact/Contacts";
import Notifications from "../components/Notification/Notifications";
import ChatWindow from "../components/Chat/ChatWindow";
import AddFriendModal from "../components/Contact/AddFriendModal";

function Home(){
	const { user } = useContext(AuthContext);
	const db = getDatabase(app);
	const auth = getAuth(app);

	const [users, setUsers] = useState([]);
	const [title, setTitle] = useState(null);
	const [lastChat, setLastChat] = useState({});
	const [friendRequests, setFriendRequests] = useState([]);
	const [friends, setFriends] = useState([]);
	const [notificationsList, setNotificationsList] = useState([]);
	const [openModal, setOpenModal] = useState(false);
	const [activeChat, setActiveChat] = useState(null);

	// Initial State Loader: Binabasa ang na-save na read state sa LocalStorage sa unang pag-load ng page
	const [readChats, setReadChats] = useState(() =>{
		if (!user?.uid) return {};
		try {
			const save = localStorage.getItem(`readChats_${user.uid}`);
			return save ? JSON.parse(save) : {};
		} catch (error) {
			return {};
		}
	});

	// Para makita kung sino yung online
	useEffect(() =>{
		if (!user?.uid) return;
		const connectedRef = ref(db, ".info/connected");
		const userStatusRef = ref(db, `users/${user.uid}/isOnline`);

		const unsubscribeConnected = onValue(connectedRef, (snapshot) => {
			if (snapshot.val() === true) {
				// Awtomatikong magiging false kapag nag-close ng browser/app o nawalan ng internet
				onDisconnect(userStatusRef).set(false);
				// Gawing true (Online) habang nakakonekta
				set(userStatusRef, true);
			}
		});

		// Get all users
		const userRef = ref(db, "users");
		const unsubscribes = onValue(userRef, (snapshot) =>{
			if(snapshot.exists()){
				const data = snapshot.val();
				const usersArray = Object.entries(data).map(([uid, value]) => ({
					uid,
					...value
				}));
				setUsers(usersArray);
			}else { setUsers([]); }
		});

		// Get Friend Requests
		const requestRef = ref(db, (`friendRequests/${user.uid}`));
		const unsubscribeRequests = onValue(requestRef, (snapshot) =>{
			if(snapshot.exists()){
				const data = snapshot.val();

				const incomingList = Object.entries(data)
					.filter(([_, value]) => value?.status === 'received')
					.map(([senderUid, value]) => ({
						senderUid,
						timestamp: value.timestamp,
						status: value.status,
					}));
				
				setFriendRequests(incomingList);
			}else{ setFriendRequests([]); }
		});

		// Get the notifications
		const notifRef = ref(db, `notifications/${user.uid}`);
    const unsubNotifs = onValue(notifRef, (snapshot) => {
      if (snapshot.exists()) {
        const data = snapshot.val();
        // Convert object to array
        const formattedNotifs = Object.keys(data).map((key) => ({
          id: key,
          ...data[key]
        }));
        setNotificationsList(formattedNotifs);
      } else {
        setNotificationsList([]);
      }
    });

		// Get the last message of users
		const userLastChatRef = ref(db, `lastChatMessage/${user.uid}`);
		const unsubscribeUserLastChat = onValue(userLastChatRef, (snapshot) =>{
			// stored bilang object para mabilis  hanapin
			setLastChat(snapshot.exists() ? snapshot.val() : {})
		});

		// Get all friends
		const friendsRef = ref(db, `friends/${user.uid}`);
		const unsubscribeFriends = onValue(friendsRef, (snapshot) =>{
			if (snapshot.exists()) {
				const data = snapshot.val();
				// Hanapin ang UIDs na may status na "friends"
				const confirmedUIDs = Object.entries(data)
					.filter(([_, details]) => details.status === "friends" || details === true)
					.map(([friendUid]) => friendUid);
				setFriends(confirmedUIDs);
			} else {
				setFriends([]);
			}
		});

		return () => {
			if (auth.currentUser) {
        set(userStatusRef, false);
      }
			unsubscribeConnected();
			unsubscribes();
			unsubscribeRequests();
			unsubscribeUserLastChat();
			unsubscribeFriends();
			unsubNotifs();
		};
	}, [user?.uid, db]);

	const [isSidebarOpen, setIsSidebarOpen] = useState(() => {
		const savedState = localStorage.getItem("sidebarOpen");
		return savedState !== null ? JSON.parse(savedState) : true;
	});
	
	useEffect(() => {
		localStorage.setItem("sidebarOpen", JSON.stringify(isSidebarOpen));
	}, [isSidebarOpen]);

	// To handle resizing the page and for responsiveness
	const { width, height } = useWindowSize();
	const isMobile = width < 80;
	const sidebarHidden = width >= 600;
	const closeSidebar = width < 1280;
	const location = useLocation();

	useEffect(() =>{
		if (width < 1024) {
			// MOBILE / TABLET: Kusa nating iclose ang active chat kapag lumipat ng tab
			setActiveChat(null);
		}
	}, [location.pathname, width]);

	useEffect(() =>{
		if(closeSidebar) setIsSidebarOpen(false);
	}, [closeSidebar, sidebarHidden]);

	// Dito natin itatago kung sino ang kasalukuyang pino-click na kausap
	const [searchParams] = useSearchParams();
	const chatIdFromUrl = searchParams.get('id');
	useEffect(() => {
		// Kung may ID sa URL at may listahan ka ng users, hanapin at i-set as activeChat
		if (chatIdFromUrl) {
			const selectedUser = users.find(u => u.uid === chatIdFromUrl);
			if (selectedUser) {
				setActiveChat(selectedUser);
				setTitle(`${selectedUser.firstName} ${selectedUser.lastName}`);
			}
		}
	}, [chatIdFromUrl, users])

	const totalUnreadChats = users.reduce((acc, friend) => {
		const chatInfo = lastChat?.[friend.uid];
		const lastMessageTimestamp = chatInfo?.timestamp;
		const isSelfSender = chatInfo?.senderId === user.uid;
		const isFriendSender = Boolean(chatInfo?.senderId) && !isSelfSender;
		const lastReadTimestamp = readChats[friend.uid];

		const isUnread = isFriendSender && (!lastReadTimestamp || lastMessageTimestamp > lastReadTimestamp)
		return isUnread ? acc + 1 : acc;
	}, 0);

	const [lastReadNotifications, setLastReadNotifications] = useState(() => {
    if (!user?.uid) return 0;
    const saved = localStorage.getItem(`readNotifs_${user.uid}`);
    return saved ? Number(saved) : 0;
  });

  // Binibilang ang hindi pa nababasang notifications
  const unreadNotificationsCount = notificationsList.filter((notif) => {
    return !lastReadNotifications || notif.timestamp > lastReadNotifications;
  }).length;

  const markNotificationsAsRead = () => {
    const now = Date.now();
    setLastReadNotifications(now);
    if (user?.uid) {
      localStorage.setItem(`readNotifs_${user.uid}`, now.toString());
    }
  };

	return(
		<>
			<title>{`${title ? (`${title} | ReiChat`) : ('Reichat')}`}</title>		
			<main className={`relative h-dvh bg-zinc-950  overflow-hidden py-1.5 px-1.5 sm:py-3.5 flex ${isMobile ? 'ml-0' : isSidebarOpen ? "ml-76" : "ml-18"}`}>
				<Sidebar isSidebarOpen={isSidebarOpen} setIsSidebarOpen={setIsSidebarOpen} isMobile={isMobile} unreadNotificationsCount={unreadNotificationsCount} markNotificationsAsRead={markNotificationsAsRead}
				sidebarHidden={sidebarHidden} height={height} friendRequests={friendRequests} width={width} totalUnreadChats={totalUnreadChats} setActiveChat={setActiveChat}/>

				<aside className={`w-full lg:w-96 xl:w-md shrink-0 h-full p-3 overflow-hidden rounded-lg bg-zinc-800 ${activeChat ? "hidden lg:flex lg:flex-col" : "flex flex-col"}`}>
					{/* Outlet renders <Chats /> || <Contacts/> */}
					<Outlet context={{ users, activeChat, setActiveChat, title, setTitle, openModal, setOpenModal, friendRequests, setFriendRequests, lastChat, friends, readChats, setReadChats, notificationsList }}/>
				</aside>

				<section className={`h-full bg-zinc-800 grow overflow-hidden rounded-lg md:mx-2 min-w-0 ${activeChat ? "flex flex-col w-full" : "hidden md:flex lg:flex-col"}`}>
					<ChatWindow activeChat={activeChat} onBack={() => setActiveChat(null)}/>
				</section>

				{openModal && (<AddFriendModal isOpen={openModal} onClose={() => setOpenModal((prev) => !prev)}/>)}
			</main>

		</>
	);
}

export default Home;