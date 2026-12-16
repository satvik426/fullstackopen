import { useEffect, useState } from 'react'
import { Container } from '@mui/material'
import {
  BrowserRouter as Router,
  Navigate,
  Route,
  Routes,
  useMatch,
  useNavigate,
} from 'react-router-dom'
import BlogForm from './components/BlogForm'
import BlogList from './components/BlogList'
import BlogView from './components/BlogView'
import LoginForm from './components/LoginForm'
import Navbar from './components/Navbar'
import Notification from './components/Notification'
import blogService from './services/blogs'
import loginService from './services/login'

const AppContent = () => {
  const [blogs, setBlogs] = useState([])
  const [user, setUser] = useState(null)
  const [notification, setNotification] = useState(null)
  const navigate = useNavigate()

  useEffect(() => {
    blogService.getAll().then((initialBlogs) => {
      setBlogs(initialBlogs)
    })
  }, [])

  useEffect(() => {
    const loggedUserJSON = window.localStorage.getItem('loggedBlogappUser')
    if (loggedUserJSON) {
      const savedUser = JSON.parse(loggedUserJSON)
      setUser(savedUser)
      blogService.setToken(savedUser.token)
    }
  }, [])

  const notify = (message, type = 'success') => {
    setNotification({ message, type })
    setTimeout(() => {
      setNotification(null)
    }, 4000)
  }

  const handleLogin = async (credentials) => {
    try {
      const loggedInUser = await loginService.login(credentials)
      window.localStorage.setItem(
        'loggedBlogappUser',
        JSON.stringify(loggedInUser)
      )
      blogService.setToken(loggedInUser.token)
      setUser(loggedInUser)
      notify(`Welcome back, ${loggedInUser.name}`)
      return true
    } catch {
      notify('wrong username or password', 'error')
      return false
    }
  }

  const handleLogout = () => {
    window.localStorage.removeItem('loggedBlogappUser')
    blogService.setToken(null)
    setUser(null)
    navigate('/')
  }

  const handleCreateBlog = async (newBlog) => {
    try {
      const created = await blogService.create(newBlog)
      setBlogs(blogs.concat(created))
      notify(`a new blog ${created.title} by ${created.author} added`)
      navigate('/')
      return true
    } catch (error) {
      notify(error.response?.data?.error || 'failed to create blog', 'error')
      return false
    }
  }

  const handleLike = async (blog) => {
    const updatedPayload = {
      user: blog.user?.id || blog.user,
      likes: blog.likes + 1,
      author: blog.author,
      title: blog.title,
      url: blog.url,
    }
    const returned = await blogService.update(blog.id, updatedPayload)
    setBlogs(blogs.map((b) => (b.id === blog.id ? returned : b)))
  }

  const handleDelete = async (blog) => {
    if (!window.confirm(`Remove blog ${blog.title} by ${blog.author}?`)) {
      return
    }
    await blogService.remove(blog.id)
    setBlogs(blogs.filter((b) => b.id !== blog.id))
    notify(`Removed ${blog.title}`)
    navigate('/')
  }

  const match = useMatch('/blogs/:id')
  const matchedBlog = match
    ? blogs.find((blog) => blog.id === match.params.id)
    : null

  return (
    <Container maxWidth="md" sx={{ pb: 6 }}>
      <Navbar user={user} onLogout={handleLogout} />
      <Notification notification={notification} />
      <Routes>
        <Route path="/" element={<BlogList blogs={blogs} />} />
        <Route
          path="/login"
          element={user ? <Navigate replace to="/" /> : <LoginForm onLogin={handleLogin} />}
        />
        <Route
          path="/create"
          element={
            user ? (
              <BlogForm createBlog={handleCreateBlog} />
            ) : (
              <Navigate replace to="/login" />
            )
          }
        />
        <Route
          path="/blogs/:id"
          element={
            <BlogView
              blog={matchedBlog}
              user={user}
              onLike={handleLike}
              onDelete={handleDelete}
            />
          }
        />
      </Routes>
    </Container>
  )
}

const App = () => {
  return (
    <Router>
      <AppContent />
    </Router>
  )
}

export default App
