# 💬 ReiChat - Real-time Chat Application

ReiChat is a modern, responsive real-time chat application built with **React**, **Tailwind CSS**, and **Firebase Realtime Database**. It features live messaging, real-time presence tracking, friend management (add, accept, decline, remove), and an in-app notification center.

🚀 **Live Demo:** [https://reichats.vercel.app](https://reichats.vercel.app)

---

## ✨ Features

* **Authentication**: Secure user sign-up and sign-in powered by Firebase Auth.
* **Real-time Messaging**: Instant one-on-one messaging with active chat tracking and unread message indicators.
* **Presence System**: Real-time online/offline user status tracking via Firebase `.info/connected`.
* **Friend Management System**:
  * Search and add users by Email or Username.
  * Validation checks (prevents duplicate requests, self-adding, or re-adding existing friends).
  * Status actions: Accept, Decline, Cancel, and Remove friends.
* **In-App Notification Center**: Real-time updates for incoming friend requests and status updates.
* **Responsive Layout**: Tailored for both desktop and mobile screens with custom sidebars and modals.

---

## 🛠️ Tech Stack

* **Frontend**: React.js, React Router DOM (v6), Tailwind CSS, Lucide React (Icons)
* **Backend & Database**: Firebase Realtime Database
* **Authentication**: Firebase Auth
* **Deployment**: Vercel

---