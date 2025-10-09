import './App.css';
import Navbar from '@/components/Navbar/Navbar';
import Home from '@/components/Home/Home';
import Footer from '@/components/Footer/Footer';
import Chat from '@/components/Chat/Chat';
import { useAuth } from './modules/auth/AuthContext';

function App() {
  const { isAuthenticated } = useAuth();

  return (
    <>
      <Navbar />
      <Home />
      <Footer />
      {isAuthenticated && <div className='chat-fab'>
        <button className='chat-icon'>Chatbot</button>
        <div className='popup-chat'>
          <Chat />
        </div>
      </div>
      }
    </>
  );
}

export default App;
