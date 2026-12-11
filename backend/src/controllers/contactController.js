export async function submitContact(req, res) {
  try {
    const { name, email, subject, message } = req.body || {}

    if (!name || !email || !subject || !message) {
      return res.status(400).json({
        success: false,
        message: "All fields (name, email, subject, message) are required.",
      })
    }

    console.log("Contact Form Submission:", { name, email, subject, message })

    // Simulate async processing delay matching original Next.js Server Action
    await new Promise((resolve) => setTimeout(resolve, 1000))

    return res.json({
      success: true,
      message: "Thank you! Your message has been sent to nitin.860sharma@gmail.com. We'll get back to you soon.",
    })
  } catch (error) {
    console.error("Contact Submission Error:", error)
    return res.status(500).json({
      success: false,
      message: "Failed to send message. Please try again later.",
    })
  }
}

