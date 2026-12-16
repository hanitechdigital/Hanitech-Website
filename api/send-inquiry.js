
export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({
      error: "Method not allowed"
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
      message
    } = req.body || {};

    if (!fullName || !businessName || !phone || !software) {
      return res.status(400).json({
        error: "Missing required fields"
      });
    }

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
          subject: `New Website Inquiry - ${businessName}`,
          text: `
New HaniTech Website Inquiry

Name: ${fullName}
Business: ${businessName}
Phone: ${phone}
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
    console.error(error);
    return res.status(500).json({
      error: "Server error"
    });
  }
}
