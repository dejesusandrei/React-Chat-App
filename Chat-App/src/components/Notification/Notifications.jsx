import { useOutletContext } from 'react-router-dom';
import { useContext, useEffect, useState } from 'react';
import { ref, set, update, onValue, getDatabase } from "firebase/database";
import app from "../../firebase/firebase.config";
import { AuthContext } from "../../context/AuthProvider";
import { formatShortTime } from '../../utility/formatShortTime';
import '../../index.css'

export default function Notifications(){
	const { user } = useContext(AuthContext);
	const { notificationsList = [], users = [] } = useOutletContext() || {};
	// const db = getDatabase(app);

	// const [users, setUsers] = useState([]);

	// useEffect(() =>{
	// 	if (!user?.uid) return;

	// 	// Get Users
	// 	const userRef = ref(db, ('users'));
	// 	const unsubscribe = onValue(userRef, (snapshot) => {
	// 		if(snapshot.exists()){ setUsers(snapshot.val()); }
	// 	})

	// 	return () =>{
	// 		unsubscribe();
	// 	}
	// }, [user?.uid, db]);

	return(
		<>
			<header className="header ">
					<h1 className="text-[25px] font-roboto font-bold text-black dark:text-white">Notification</h1>
			</header>
			<div className="flex flex-col flex-1 h-full min-h-0 overflow-y-auto scrollbar-none">
				{notificationsList.length === 0 ? (
					<div className='text-center font-poppins text-[14px] sm:text-[15px] truncate text-black dark:text-zinc-200 mt-4'>
							No notifications found.
					</div>
				) : (
					<div className="flex flex-col justify-center  w-full gap-y-1 mt-3">
						{[...notificationsList].sort((a, b) => {
							const timeA = a.timestamp || 0;
							const timeB = b.timestamp || 0;
							return timeB - timeA;
						}).map(({id, senderUid, timestamp, status}) =>{
							const friendData = Array.isArray(users) ? users.find((u) => u.uid === senderUid) : users[senderUid];

							return(
								<div key={id || `${senderUid}_${timestamp}`} className= 'flex gap-2.5 items-center grow h-12.5 mt-2'>
									<div className="relative shrink-0">
										<div className="image flex justify-center items-center text-white font-semibold w-9 h-9 sm:w-10 sm:h-10 rounded-full"style={{ backgroundColor: friendData?.avatarColor || "#4B5563" }}>
											{friendData?.firstName?.[0]?.toUpperCase() || "?"}
										</div>
									</div>
									<div className="flex flex-col text-left font-roboto flex-1 min-w-0">
										<p className="text-[13px] sm:text-[14px] text-zinc-400 wrap-break-words leading-tight w-60">
											<span className="font-semibold text-white mr-1">
												{friendData ? `${friendData.firstName} ${friendData.lastName}` : "Someone"}
											</span>
											{status === 'received' && "sent you a friend request."}
                      {status === 'accepted' && "accepted your friend request."}
                      {status === 'declined' && "declined your friend request."}
                      {status === 'cancelled' && "cancelled the friend request."}
											<span className="pl-1 text-zinc-500 whitespace-nowrap">
												· {formatShortTime(timestamp)}
											</span>
										</p>
                  </div>
								</div>
							);
						})}
					</div>
				)}
			</div>
		</>
	);
}