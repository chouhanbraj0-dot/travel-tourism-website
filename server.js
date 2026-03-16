const express = require("express")
const { execFile } = require("child_process")
const bodyParser = require("body-parser")
const path = require("path")
const fs = require("fs")
const fileUpload = require("express-fileupload")

const app = express()

app.use(bodyParser.urlencoded({extended:true}))
app.use(fileUpload())

app.use(express.static("public"))

// Create uploads directory if it doesn't exist
const uploadDir = "public/uploads"
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true })
}

// Create data directory for contact submissions
const dataDir = "public/data"
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true })
}

// Store photo metadata
const photoDatabase = []

app.post("/upload", (req, res) => {
  if (!req.files || !req.files.photo) {
    res.send("<h2>Error: No file uploaded</h2>")
    return
  }

  const photoFile = req.files.photo
  const filename = Date.now() + '-' + photoFile.name
  const uploadPath = path.join(uploadDir, filename)

  photoFile.mv(uploadPath, (err) => {
    if (err) {
      res.send("<h2>Error uploading file</h2>")
      return
    }

    const photoData = {
      destination: req.body.destination,
      filename: filename,
      url: "/uploads/" + filename
    }

    photoDatabase.push(photoData)

    res.send(`<h2>Photo uploaded successfully for ${req.body.destination}!</h2><br><a href="destinations.html">Back to Destinations</a>`)
  })
})

app.get("/get-photos", (req, res) => {
  res.json(photoDatabase)
})

app.post("/book",(req,res)=>{

let name = req.body.name
let place = req.body.place

execFile("./booking.exe",[name,place],(error,stdout)=>{

if(error){
res.send("Error")
return
}

res.send(`<h2>${stdout}</h2>`)

})

})

// Contact form submission endpoint
app.post("/submit-contact", (req, res) => {
  const { name, email, message } = req.body
  
  const contactsFile = "public/data/contacts.json"
  
  // Create submission object with timestamp
  const submission = {
    id: Date.now(),
    name: name,
    email: email,
    message: message,
    timestamp: new Date().toLocaleString()
  }
  
  // Read existing contacts or create empty array
  let contacts = []
  if (fs.existsSync(contactsFile)) {
    try {
      const data = fs.readFileSync(contactsFile, 'utf8')
      contacts = JSON.parse(data)
    } catch (err) {
      contacts = []
    }
  }
  
  // Add new submission
  contacts.push(submission)
  
  // Save to file
  fs.writeFileSync(contactsFile, JSON.stringify(contacts, null, 2))
  
  res.send(`<h2>Thank you, ${name}!</h2><p>Your message has been received. We'll get back to you soon.</p><br><a href="contact.html">Back to Contact</a>`)
})

// Get all contact submissions
app.get("/get-contacts", (req, res) => {
  const contactsFile = "public/data/contacts.json"
  
  let contacts = []
  if (fs.existsSync(contactsFile)) {
    try {
      const data = fs.readFileSync(contactsFile, 'utf8')
      contacts = JSON.parse(data)
    } catch (err) {
      contacts = []
    }
  }
  
  res.json(contacts)
})

app.listen(3000,()=>{
console.log("Server running on port 3000")
})