import express from "express"

const app=express()

app.get('/', (req, res) => {
  res.send('Hello, World! 🌍');
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${process.env.PORT}`);
});