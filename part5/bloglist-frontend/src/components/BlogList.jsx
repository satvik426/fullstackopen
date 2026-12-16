import { List, ListItemButton, ListItemText, Paper, Typography } from '@mui/material'
import { Link } from 'react-router-dom'

const BlogList = ({ blogs }) => {
  const sortedBlogs = [...blogs].sort((a, b) => b.likes - a.likes)

  return (
    <Paper sx={{ mt: 3, p: 2 }}>
      <Typography variant="h5" sx={{ mb: 1, px: 1 }}>
        Blogs
      </Typography>
      <List>
        {sortedBlogs.map((blog) => (
          <ListItemButton
            key={blog.id}
            component={Link}
            to={`/blogs/${blog.id}`}
            divider
          >
            <ListItemText
              primary={blog.title}
              secondary={`${blog.author || 'Unknown author'} (${blog.likes} likes)`}
            />
          </ListItemButton>
        ))}
      </List>
    </Paper>
  )
}

export default BlogList
