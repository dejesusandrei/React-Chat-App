import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { getAuth, createUserWithEmailAndPassword, updateProfile } from "firebase/auth";
import { getDatabase, ref, set } from "firebase/database";
import { getRandomDarkColor } from "../utility/getRandomDarkColor";
import SuccessModal from "../components/SuccessModal";
import app from "../firebase/firebase.config";
import '../index.css'
import backIcon from '../assets/back-icon.png'

function Signup(){
	const [firstName, setFirstName] = useState("");
	const [lastName, setLastName] = useState("");
	const [email, setEmail] = useState("");
	const [password, setPassword] = useState("");
	const [confirmPassword, setConfirmPassword] = useState("");
	const [showConfirmPassword, setShowConfirmPassword] = useState(false);
	const [showPassword, setShowPassword] = useState(false);

	const [isPasswordMatch, setIsPasswordMatch] = useState(false);
	const [isSuccessModalOpen, setIsSuccessModalOpen] = useState(false);
	const navigate = useNavigate();

	const auth = getAuth(app);
  const db = getDatabase(app);
	
	async function handleSignup(event) {
		event.preventDefault();
		
		if (password !== confirmPassword) {
			setIsPasswordMatch(true);
			return;
		}

		setIsPasswordMatch(false);
		try{
			// 1. Create account
      const userCredential = await createUserWithEmailAndPassword(auth,email,password);
      const user = userCredential.user;

      // 2. Save the user's name in Authentication
      await updateProfile(user, {
        displayName: `${firstName.trim()} ${lastName.trim()}`,
      });

			// 3. Save user info in Realtime Database
			await set(ref(db, `users/${user.uid}`), {
				uid: user.uid,
				firstName: firstName.trim(),
				lastName: lastName.trim(),
				email: email.trim(),
				password: confirmPassword.trim(),
				avatarColor: getRandomDarkColor(),
				createdAt: new Date().toISOString(),
			});

      setFirstName("");
      setLastName("");
      setEmail("");
      setPassword("");
			setConfirmPassword("");
      setIsPasswordMatch(false);
			setIsSuccessModalOpen(true);
		}catch(error){
			console.error(`${error.code}\n${error.message}`);
		}
	}

	
	return(
		<>
			<title>Sign Up | ReiChat</title>
			<main className="w-full">
				<section className="mx-auto flex min-h-dvh max-w-7xl items-center justify-center px-4 sm:px-6 lg:px-8">
					<div className="w-full max-w-md bg-white px-5 flex flex-col items-center py-6">

						<Link to="/" className="w-full flex justify-start cursor-pointer">
							<img src={backIcon} alt="Back" className="w-8 object-contain" />
						</Link>

						<div className="text-center mt-5">
							<h2 className="text-[clamp(1.5rem,4vw,2rem)] font-bold font-roboto text-gray-800">Create an account</h2>
							<p className="text-gray-600 mt-1">SJoin ReiChat and start connecting with your friends</p>
						</div>

						<form className="mt-8 flex flex-col w-full gap-y-4.5" onSubmit={handleSignup} onKeyDown={(e) => {
							if (e.key === 'Enter') {
								e.preventDefault();
								handleSignup(e);
							}
						}}>
							<div>
								<input onChange={(e) => setFirstName(e.target.value)} value={firstName} type="text" placeholder="First Name" className="w-full rounded-md border border-gray-400 px-3 py-2 focus:outline-1 focus:outline-gray-700" required/>
								{/* <p className="text-red-500 mt-1 text-sm">Invalid email or password</p> */}
							</div>
							<div>
								<input onChange={(e) => setLastName(e.target.value)} value={lastName} type="text" placeholder="Last Name" className="w-full rounded-md border border-gray-400 px-3 py-2 focus:outline-1 focus:outline-gray-700" required/>
								{/* <p className="text-red-500 mt-1 text-sm">Invalid email or password</p> */}
							</div>
							<div>
								<input onChange={(e) => setEmail(e.target.value)} value={email} type="email" placeholder="Email" className="w-full rounded-md border border-gray-400 px-3 py-2 focus:outline-1 focus:outline-gray-700" required/>
								{/* <p className="text-red-500 mt-1 text-sm">Invalid email or password</p> */}
							</div>
							{/* Password Field */}
              <div className="relative w-full flex items-center">
                <input 
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (isPasswordMatch) setIsPasswordMatch(false);
                  }}
                  value={password}
                  type={showPassword ? "text" : "password"} 
                  placeholder="Password" 
                  className="w-full rounded-md border border-gray-400 pl-3 pr-10 py-2 focus:outline-1 focus:outline-gray-700" 
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 text-gray-500 hover:text-gray-700 cursor-pointer focus:outline-none"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? (
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 10-4.243-4.243m4.242 4.242L9.88 9.88" />
                    </svg>
                  ) : (
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12c1.274 4.057 5.065 7 9.542 7 4.477 0 8.268-2.943 9.542-7-1.274-4.057-5.065-7-9.542-7-4.477 0-8.268 2.943-9.542 7z" />
                      <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                  )}
                </button>
              </div>

              {/* Confirm Password Field */}
              <div>
                <div className="relative w-full flex items-center">
                  <input 
                    onChange={(e) => {
                      setConfirmPassword(e.target.value);
                      if (isPasswordMatch) setIsPasswordMatch(false);
                    }} 
                    value={confirmPassword}
                    type={showConfirmPassword ? "text" : "password"} 
                    placeholder="Confirm Password" 
                    className={`w-full rounded-md border pl-3 pr-10 py-2 focus:outline-1 focus:outline-gray-700 ${isPasswordMatch ? 'border-red-500' : 'border-gray-400'}`} 
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3 text-gray-500 hover:text-gray-700 cursor-pointer focus:outline-none"
                    aria-label={showConfirmPassword ? "Hide password" : "Show password"}
                  >
                    {showConfirmPassword ? (
                      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 10-4.243-4.243m4.242 4.242L9.88 9.88" />
                      </svg>
                    ) : (
                      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12c1.274 4.057 5.065 7 9.542 7 4.477 0 8.268-2.943 9.542-7-1.274-4.057-5.065-7-9.542-7-4.477 0-8.268 2.943-9.542 7z" />
                        <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      </svg>
                    )}
                  </button>
                </div>
                {isPasswordMatch && (<p className="text-red-500 text-sm mt-1">Passwords do not match.</p>)}
              </div>
							<button type="submit" className="w-full bg-gray-700 text-white py-2 px-4 mt-2 rounded-md hover:bg-gray-600 transition-colors cursor-pointer">Create Account</button>
						</form>

						<div className="mt-5 text-center text-gray-600">
							Already have an account? <Link to="/" className="text-blue-500 hover:underline">Sign In</Link>
						</div>

					</div>
				</section>
				<SuccessModal 
          isOpen={isSuccessModalOpen} 
					onClose={() => setIsSuccessModalOpen(false)} 
					onDashboard={() => navigate('/home')} 
					title="Account created successfully!" 
					message="Welcome to ReiChat your account has been created and you can now start connecting with your friends."
        />
      </main>
		</>
	);
}

export default Signup;