
export default async function handler(req, res) {
  // Only POST requests are accepted
  if (req.method !== "POST") {
    return res.status(405).json({
      error: "Method not allowed"
    });
  }

  // Check allowed website origin
  const origin = req.headers.origin || req.headers.referer;

  if (!origin) {
    return res.status(403).json({
      error: "Request origin required"
    });
  }

  try {
    const hostname = new URL(origin).hostname;

    const allowedHosts = [
      "hanitechdigital.com",
      "www.hanitechdigital.com"
    ];

    if (!allowedHosts.includes(hostname)) {
      return res.status(403).json({
        error: "Origin not allowed"
      });
    }
  } catch {
    return res.status(403).json({
      error: "Invalid origin"
    });
  }

  try {
    const {
      fullName,
      businessName,
      phone,
      email,
      software,
      package: selectedPackage,
      branches,
      users,
      message,
      website
    } = req.body || {};

    // Honeypot: silently discard bot submissions
    if (typeof website === "string" && website.trim()) {
      return res.status(200).json({
        success: true
      });
    }

    // Validate required fields
    const required = [
      fullName,
      businessName,
      phone,
      software
    ];

    if (
      !required.every(
        value =>
          typeof value === "string" &&
          value.trim().length > 0
      )
    ) {
      return res.status(400).json({
        error: "Missing required fields"
      });
    }

    // Validate maximum lengths
    if (
      fullName.length > 100 ||
      businessName.length > 150 ||
      phone.length > 30 ||
      software.length > 100 ||
      (typeof email === "string" && email.length > 150) ||
      (typeof message === "string" && message.length > 3000)
    ) {
      return res.status(400).json({
        error: "Input is too long"
      });
    }

    // Validate email
    if (
      email &&
      (
        typeof email !== "string" ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
      )
    ) {
      return res.status(400).json({
        error: "Invalid email address"
      });
    }

    // Check Resend API key
    if (!process.env.RESEND_API_KEY) {
      console.error("RESEND_API_KEY is missing");

      return res.status(500).json({
        error: "Email service is not configured"
      });
    }

    // Send notification email
    const response = await fetch(
      "https://api.resend.com/emails",
      {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${process.env.RESEND_API_KEY}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          from: "HaniTech Website <notifications@mail.hanitechdigital.com>",
          to: ["info@hanitechdigital.com"],
          subject: `New Website Inquiry - ${businessName.trim()}`,
          text: `
New HaniTech Website Inquiry

Name: ${fullName.trim()}
Business: ${businessName.trim()}
Phone: ${phone.trim()}
Email: ${email || "Not provided"}
Software: ${software}
Package: ${selectedPackage || "Not selected"}
Branches: ${branches ?? "Not specified"}
Users: ${users ?? "Not specified"}

Requirements:
${message || "None"}
          `
        })
      }
    );

    const result = await response.json();

    if (!response.ok) {
      console.error("Resend error:", result);

      return res.status(502).json({
        error: "Email sending failed"
      });
    }

    return res.status(200).json({
      success: true
    });

  } catch (error) {
    console.error("Inquiry API error:", error);

    return res.status(500).json({
      error: "Server error"
    });
  }
}
