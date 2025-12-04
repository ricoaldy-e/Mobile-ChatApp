# 📱 React Native Chat App

A simple chat application built using **React Native (Expo)** and **Firebase**.  
This project includes authentication, real-time messaging, image sending, user profiles, and a confirmation modal with animations.

---

## ✨ Features

### 🔐 Authentication
- Login using email or username  
- Input validation  
- Register with unique username check  
- Update user profile

### 💬 Real-Time Chat
- Send text messages  
- Send images (Image Picker + Image Manipulator)  
- Real-time updates using **Cloud Firestore**  
- Local caching using **AsyncStorage**

### 🖼️ Media Support
- Image compression & resizing  
- Preview image before sending

### 👤 User Profile
- View username, email, join date, last login  
- Email verification status  
- Profile UI layout

### 📦 Custom Components
#### ConfirmModal
- Scale + fade animation  
- Confirm & cancel actions  
- Used for logout confirmation

---

## 🛠️ Tech Stack

- **React Native (Expo)**
- **Firebase Authentication**
- **Cloud Firestore**
- **AsyncStorage**
- **Expo Image Picker**
- **Expo Image Manipulator**
- **React Navigation**
- **Ionicons**

---

## 📂 Project Structure

```
ChatApp/
│
├── components/
│   └── ConfirmModal.tsx
│
├── screens/
│   ├── LoginScreen.tsx
│   ├── RegisterScreen.tsx
│   ├── ChatScreen.tsx
│   └── ProfileScreen.tsx
│
├── firebase.ts
│
└── App.tsx
```

---

## 🚀 How to Run

### Install dependencies
```bash
npm install
```

### Start the Expo development server
```bash
expo start
```

### Scan the QR Code
- Expo Go (Android)
- Camera / Expo Go (iPhone)

---

## 🔧 Firebase Setup

Add your Firebase config in:

```
firebase.ts
```

---


Platform-Based Development (PBP) — Mobile App Project