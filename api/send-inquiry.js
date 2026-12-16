
export default async function handler(req, res) {
  // 1. Allow POST only
  if (req.method !== "POST") {
    return res.status(405).json({
      error: "Method not allowed"
    });
  }

  // 2. Allow requests from HaniTech domain only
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
    // 3. Validate input
    const {
      fullName,
      businessName,
      phone,
      email,
      software,
      package: selectedPackage,
      branches,
      users,
      message
    } = req.body || {};

    const required = [
      fullName,
      businessName,
      phone,
      software
    ];

    if (
      !required.every(
        value => typeof value === "string" && value.trim()
      )
    ) {
      return res.status(400).json({
        error: "Missing required fields"
      });
    }

    if (
      fullName.length > 100 ||
      businessName.length > 150 ||
      phone.length > 30 ||
      software.length > 100 ||
      (email && email.length > 150) ||
      (message && message.length > 3000)
    ) {
      return res.status(400).json({
        error: "Input is too long"
      });
    }

    if (
      email &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    ) {
      return res.status(400).json({
        error: "Invalid email address"
      });
    }

    // 4. Check API key
    if (!process.env.RESEND_API_KEY) {
      console.error("RESEND_API_KEY is missing");

      return res.status(500).json({
        error: "Email service is not configured"
      });
    }

    // 5. Send email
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
