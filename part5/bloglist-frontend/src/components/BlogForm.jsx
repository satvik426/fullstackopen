import { useState } from 'react'
import { Box, Button, Paper, TextField, Typography } from '@mui/material'

const BlogForm = ({ createBlog }) => {
  const [title, setTitle] = useState('')
  const [author, setAuthor] = useState('')
  const [url, setUrl] = useState('')

  const handleSubmit = async (event) => {
    event.preventDefault()
    const ok = await createBlog({
      title,
      author,
      url,
    })
    if (ok !== false) {
      setTitle('')
      setAuthor('')
      setUrl('')
    }
  }

  return (
    <Paper sx={{ p: 3, maxWidth: 520, mt: 3 }}>
      <Typography variant="h5" gutterBottom>
        Create new blog
      </Typography>
      <Box component="form" onSubmit={handleSubmit} sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        <TextField
          label="title"
          value={title}
          onChange={({ target }) => setTitle(target.value)}
          placeholder="write blog title here"
          required
          fullWidth
        />
        <TextField
          label="author"
          value={author}
          onChange={({ target }) => setAuthor(target.value)}
          placeholder="write blog author here"
          fullWidth
        />
        <TextField
          label="url"
          value={url}
          onChange={({ target }) => setUrl(target.value)}
          placeholder="write blog url here"
          required
          fullWidth
        />
        <Button type="submit" variant="contained">
          create
        </Button>
      </Box>
    </Paper>
  )
}

export default BlogForm
