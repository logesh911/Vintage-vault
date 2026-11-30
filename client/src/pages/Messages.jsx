
import { useEffect, useState } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import { MessageCircle, Send, ArrowLeft } from 'lucide-react'
import api from '../utils/api'

export default function Messages() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const productId = searchParams.get('productId')

  const [conversations, setConversations] = useState([])
  const [activeConversation, setActiveConversation] = useState(null)
  const [messages, setMessages] = useState([])
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')

  const currentUser = JSON.parse(localStorage.getItem('vv-user') || '{}')

  async function loadConversations() {
    const { data } = await api.get('/messages/conversations')
    setConversations(data)
    return data
  }



useEffect(() => {
  if (!localStorage.getItem('vv-token')) return

  const interval = setInterval(async () => {
    try {
      const { data } = await api.get('/messages/conversations')
      setConversations(data)
    } catch (error) {
      console.error('Inbox refresh failed:', error)
    }
  }, 5000)

  return () => clearInterval(interval)
}, [])


  useEffect(() => {
    async function initialize() {
      if (!localStorage.getItem('vv-token')) {
        navigate('/login')
        return
      }

      try {
        setLoading(true)
        setError('')

        if (productId) {
          const { data: conversation } = await api.post(
            '/messages/conversations',
            { productId }
          )

          await loadConversations()
          setActiveConversation(conversation)
        } else {
          const data = await loadConversations()
          if (data.length > 0) setActiveConversation(data[0])
        }
      } catch (err) {
        setError(err.response?.data?.message || 'Could not load conversations.')
      } finally {
        setLoading(false)
      }
    }

    initialize()
  }, [productId, navigate])

  useEffect(() => {
    if (!activeConversation?._id) return

    let cancelled = false

    async function loadMessages() {
      try {
        const { data } = await api.get(
          `/messages/${activeConversation._id}`
        )
        if (!cancelled) setMessages(data)
      } catch (err) {
        if (!cancelled) {
          setError(err.response?.data?.message || 'Could not load messages.')
        }
      }
    }

    setMessages([])
    loadMessages()

    return () => {
      cancelled = true
    }
  }, [activeConversation?._id])

  async function sendMessage(e) {
    e.preventDefault()

    if (!message.trim() || !activeConversation || sending) return

    try {
      setSending(true)
      const { data } = await api.post(
        `/messages/${activeConversation._id}`,
        { body: message.trim() }
      )

      setMessages(prev => [...prev, data])
      setMessage('')
      setError('')
      await loadConversations()
    } catch (err) {
      setError(err.response?.data?.message || 'Message could not be sent.')
    } finally {
      setSending(false)
    }
  }

  
function getOtherParticipant(conversation) {
  const currentUserId = String(currentUser._id || currentUser.id || '')

  return conversation.participants?.find(
    person => String(person._id) !== currentUserId
  )
}


  return (
    <section className="section-wrap page-section">
      <div className="page-intro">
        <div className="eyebrow">COLLECTOR TO COLLECTOR</div>
        <h1>Your <em>conversations</em></h1>
        <p>Contact sellers and discuss products directly.</p>
      </div>

      {error && <p className="error-text">{error}</p>}

      {loading ? (
        <p>Loading conversations...</p>
      ) : (
        <div className="messages-layout">
          <aside className="conversation-sidebar">
            <h3>Messages</h3>

            {conversations.length === 0 ? (
              <p className="messages-empty">
                No conversations yet. Open a product and message its seller.
              </p>
            ) : (
              conversations.map(conversation => {
                const other = getOtherParticipant(conversation)

                return (
                  <button
                    type="button"
                    key={conversation._id}
                    className={`conversation-item ${
                      activeConversation?._id === conversation._id
                        ? 'active'
                        : ''
                    }`}
                    onClick={() => setActiveConversation(conversation)}
                  >
                    <MessageCircle size={20} />
                    <span>
                      <b>{other?.name || 'User'}</b>
                      <small>{conversation.product?.title || 'Product conversation'}</small>
                    </span>
                  </button>
                )
              })
            )}
          </aside>

          <div className="conversation-chat">
            {activeConversation ? (
              <>
                <div className="conversation-header">
                  <button
                    type="button"
                    className="mobile-back"
                    onClick={() => setActiveConversation(null)}
                  >
                    <ArrowLeft size={18} />
                  </button>
                  <div>
                    <b>{getOtherParticipant(activeConversation)?.name || 'Conversation'}</b>
                    <small>
                      {activeConversation.product?.title || 'Product discussion'}
                    </small>
                  </div>
                </div>

                <div className="conversation-messages">
                  {messages.length === 0 ? (
                    <p className="messages-empty">
                      No messages yet. Say hello!
                    </p>
                  ) : (
                    messages.map(item => {
                      const isMine =
                        item.sender?._id === currentUser._id

                      return (
                        <div
                          key={item._id}
                          className={`message-bubble ${
                            isMine ? 'mine' : 'theirs'
                          }`}
                        >
                          <p>{item.body}</p>
                          <small>
                            {new Date(item.createdAt).toLocaleString()}
                          </small>
                        </div>
                      )
                    })
                  )}
                </div>

                <form className="message-compose" onSubmit={sendMessage}>
                  <input
                    value={message}
                    onChange={e => setMessage(e.target.value)}
                    placeholder="Write a message..."
                    maxLength={3000}
                  />
                  <button
                    className="button button-primary"
                    type="submit"
                    disabled={!message.trim() || sending}
                    aria-label="Send message"
                  >
                    <Send size={17} />
                  </button>
                </form>
              </>
            ) : (
              <div className="no-conversation">
                <MessageCircle size={34} />
                <h2>Select a conversation</h2>
                <p>Choose a conversation to view your messages.</p>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  )
}
