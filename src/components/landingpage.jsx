import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import LoginRegister from "./Auth/LoginRegister";
import Filepanel from "./modules/FilePanel";
import Editpanel from "./modules/editpanel";
import FlashCardStack from "./modules/flashCard";
import FlashCardStackWithAPI from "./FlashCardAPI";
import QuestionBankAPI from "./QuestionBankAPI";
// import FlashCardStack from "../components/modules/flashCard"

export default function Landingpage() {
  const [file, setOpenFile] = useState(false);
  const [edit, setOpenEdit] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [showAuth, setShowAuth] = useState(false);

  const { user, logout, isAuthenticated } = useAuth();

  return (
    <>
      {/* Login/Register Modal */}
      {showAuth && <LoginRegister onClose={() => setShowAuth(false)} />}

      {/* Header */}
      <header>
        <nav className="bg-gray-300 p-3 shadow-sm flex justify-between items-center">
          <h1 className="text-3xl font-semibold">📑 Flash Cards</h1>
          <div className="flex items-center gap-4">
            {isAuthenticated ? (
              <>
                <span className="text-sm">
                  Welcome, <strong>{user?.username}</strong>
                </span>
                <button
                  onClick={logout}
                  className="bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600 text-sm font-semibold"
                >
                  Logout
                </button>
              </>
            ) : (
              <button
                onClick={() => setShowAuth(true)}
                className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 text-sm font-semibold"
              >
                Login / Register
              </button>
            )}
          </div>
        </nav>
      </header>

      {!isAuthenticated ? (
        <div className="flex items-center justify-center h-screen">
          <div className="text-center">
            <h2 className="text-2xl font-bold mb-4">
              Welcome to FlashNotes
            </h2>
            <p className="text-gray-600 mb-6">
              Please login or register to access your flashcards and questions
            </p>
            <button
              onClick={() => setShowAuth(true)}
              className="bg-blue-500 text-white px-6 py-3 rounded-lg hover:bg-blue-600 font-semibold"
            >
              Get Started
            </button>
          </div>
        </div>
      ) : (
        <section className="flex justify-between">
          {/* Sidebar */}
          <aside className="fixed left-0 top-[60px] z-60 flex bg-blue-100 h-[calc(100vh-56px)] gap-4">
            {/* Icon Bar */}
            <nav className="px-3 py-3">
              <ul className="flex flex-col items-center">
                <li title="File" className="text-xl">
                  <button
                    className="cursor-pointer hover:scale-130 transition"
                    onClick={() => {
                      setOpenFile(!file);
                      setOpenEdit(false);
                    }}
                  >
                    📂
                  </button>
                </li>

                <li
                  title="Edit"
                  className="cursor-pointer text-xl mt-3 hover:scale-130 transition"
                >
                  <button
                    className="cursor-pointer hover:scale-110 transition"
                    onClick={() => {
                      setOpenEdit(!edit);
                      setOpenFile(false);
                    }}
                  >
                    ✂️
                  </button>
                </li>

                <li
                  title="Find"
                  className="cursor-pointer text-xl mt-3 hover:scale-130 transition"
                >
                  🔍
                </li>
                <li
                  title="Quiz"
                  className="cursor-pointer text-xl mt-3 hover:scale-130 transition"
                >
                  🧩
                </li>
              </ul>
            </nav>

            {/* Panel Container */}
            {(file || edit) && (
              <nav className="bg-purple-100 px-3 py-2 border-l border-purple-200">
                {file && <Filepanel />}
                {edit && <Editpanel />}
              </nav>
            )}
          </aside>

          {/* Bottom Docked Question Bank */}
          <section>

{/* Bottom Docked Question Bank */}
<div
  className={`
    fixed bottom-0
    left-0
    transition-all duration-300
    ${file || edit ? "ml-84" : "ml-13"}
    w-[calc(100%-7.25rem)]
    z-40
  `}
>
  <QuestionBankAPI />
</div>

  </section>


         <section
  className="
    flex-1
    flex justify-center items-start
    transition-all duration-300
    overflow-hidden
  "
>
  <div className="w-full max-w-3xl flex justify-center">
    <FlashCardStackWithAPI className="z-10"/>
    {/* <FlashCardStack className="z-10"/> */}
  </div>
</section>

          <aside
            className={`
    fixed right-0 top-[60px]
    h-[calc(100vh-56px)]
    bg-white border-l shadow-lg
    flex flex-col
    z-50
    transition-all duration-300 ease-in-out
    ${chatOpen ? "w-80" : "w-16"}
  `}
          >
            {/* Chat Header */}
            <div className="flex items-center justify-between px-3 py-2 bg-gray-100 border-b">
              <div className="flex items-center gap-2">
                <span className="text-xl">🤖</span>
                {chatOpen && (
                  <h2 className="font-semibold text-gray-700">AI Assistant</h2>
                )}
              </div>

              <button
                onClick={() => setChatOpen(!chatOpen)}
                className="cursor-pointer text-sm hover:scale-130 transition"
              >
                {chatOpen ? "➖" : "➕"}
              </button>
            </div>

            {/* Chat Messages */}
            <div className="flex-1 overflow-y-auto p-3 space-y-3 text-sm"></div>

            {/* Chat Input */}
            {chatOpen && (
              <div className="border-t p-2 flex gap-2">
                <input
                  type="text"
                  placeholder="Ask AI…"
                  className="
        flex-1 px-3 py-2 text-sm
        border rounded-lg
        focus:outline-none focus:ring-1 focus:ring-blue-400
      "
                />
                <button className="px-3 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600">
                  ➤
                </button>
              </div>
            )}
          </aside>
        </section>
      )}
    </>
  );
}