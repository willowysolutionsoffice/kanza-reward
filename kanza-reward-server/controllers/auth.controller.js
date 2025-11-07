export const registerUser = async (req, res) => {
  try {
    // logic
    res.status(201).json({ message: "User registered" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
