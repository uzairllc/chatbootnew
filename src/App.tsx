import { useState, useRef, useEffect } from 'react'
import { GoogleGenerativeAI } from '@google/generative-ai'
import './App.css'

interface Message {
  role: 'user' | 'assistant'
  content: string
}

// ⚠️ Make sure this key is correct and valid
const API_KEY = 'AIzaSyBYhCfgvMMB7Op0m6_SUIHqeF2ekbZcXGU' 
const genAI = new GoogleGenerativeAI(API_KEY)

function App() {
  const [messages, setMessages] = useState<Message[]>([
    { role: 'assistant', content: 'Hello! I am your AI assistant. How can I help you today?' }
  ])
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }
  useEffect(() => {
    scrollToBottom()
  }, [messages, isLoading])

  const handleSend = async () => {
    if (!input.trim() || isLoading) return

    const userMessage: Message = { role: 'user', content: input.trim() }
    
    setMessages(prev => [...prev, userMessage])
    setInput('')
    setIsLoading(true)

    try {
      const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' })
      const validHistory = messages.filter((msg, index) => {
         return index > 0 || msg.role === 'user';
      });

      const history = validHistory.map(msg => ({
        role: msg.role === 'user' ? 'user' : 'model',
        parts: [{ text: msg.content }]
      }))

      const chat = model.startChat({ history })
      const result = await chat.sendMessage(userMessage.content)
      const text = result.response.text()

      const assistantMessage: Message = {
        role: 'assistant',
        content: text
      }

      setMessages(prev => [...prev, assistantMessage])
    } catch (error) {
      console.error(error)
      setMessages(prev => [...prev, { role: 'assistant', content: 'Sorry, I encountered an error. Please try again.' }])
    } finally {
      setIsLoading(false)
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  return (
    <div className="app-container">
      <div className="chatbot-wrapper">
        <div className="chatbot-header">
          <div className="header-info">
            <div className="bot-avatar-header">AI</div>
            <div>
              <h1>AI virtual Assistant</h1>
              <p>Online • Ready to help</p>
            </div>
          </div>
        </div>

        <div className="chatbot-messages">
          {messages.map((message, index) => (
            <div
              key={index}
              className={`message-row ${message.role === 'user' ? 'user-row' : 'bot-row'}`}
            >
              {message.role === 'assistant' && (
                <div className="avatar bot-avatar">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M12 2a2 2 0 0 1 2 2v2a2 2 0 0 1-2 2 2 2 0 0 1-2-2V4a2 2 0 0 1 2-2z"/>
                    <path d="M4.93 19.07a10 10 0 0 1-1.77-5.83 2 2 0 0 1 4 0 10 10 0 0 0 4.67 8.5"/>
                    <path d="M19.07 19.07a10 10 0 0 0 1.77-5.83 2 2 0 0 0-4 0 10 10 0 0 1-4.67 8.5"/>
                    <path d="M12 12a4 4 0 1 1 0 8 4 4 0 0 1 0-8z"/>
                  </svg>
                </div>
              )}
              
              <div className={`message-bubble ${message.role === 'user' ? 'user-bubble' : 'bot-bubble'}`}>
                {message.content}
              </div>

              {message.role === 'user' && (
                 <div className="avatar user-avatar">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                      <circle cx="12" cy="7" r="4"></circle>
                    </svg>
                 </div>
              )}
            </div>
          ))}
          
          {isLoading && (
            <div className="message-row bot-row">
               <div className="avatar bot-avatar">
                  <div className="loading-dot"></div>
               </div>
              <div className="message-bubble bot-bubble loading-bubble">
                <div className="typing-indicator">
                  <span></span><span></span><span></span>
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        <div className="chatbot-input-area">
          <div className="input-wrapper">
            <textarea
              className="chatbot-input"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Message Gemini..."
              rows={1}
              disabled={isLoading}
            />
            <button
              className="send-button"
              onClick={handleSend}
              disabled={isLoading || !input.trim()}
            >
              <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor">
                <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"></path>
              </svg>
            </button>
          </div>
          <div className="disclaimer">AI can make mistakes. Please double check responses.</div>
        </div>
      </div>
    </div>
  )
}

export default App