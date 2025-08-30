const express = require('express')
const app = express()
app.use(express.json())
const {open} = require('sqlite')
const sqlite3 = require('sqlite3')
const path = require('path')
const dbPath = path.join(__dirname, 'userData.db')
const bcrypt = require('bcrypt')
let db = null
const initilizeDbandServer = async () => {
  try {
    db = await open({
      filename: dbPath,
      driver: sqlite3.Database,
    })
    app.listen(3000, () => {
      console.log('server running at http://localhost:3000')
    })
  } catch (e) {
    console.log(`Db error :${e.message}`)
    process.exit(1)
  }
}
initilizeDbandServer()
app.post('/register', async (request, response) => {
  const {username, name, password, gender, location} = request.body
  const quer = `select * from user where username='${username}';`
  const res = await db.get(quer)
  if (res === undefined) {
    if (password.length < 5) {
      response.status(400)
      response.send('Password is too short')
    } else {
      const encrtpted_pass = await bcrypt.hash(password, 10)
      const iquer = `insert into user(username,name,password,gender,location) values('${username}','${name}','${encrtpted_pass}','${gender}','${location}');`
      await db.run(iquer)
      response.status(200)
      response.send('User created successfully')
    }
  } else {
    response.status(400)
    response.send('User already exists')
  }
})

app.post('/login', async (request, response) => {
  const {username, password} = request.body
  const res = `select * from user where username='${username}';`
  const Res = await db.get(res)
  if (Res == undefined) {
    response.status(400)
    response.send('Invalid user')
  } else {
    const is_pass_matched = await bcrypt.compare(password, Res.password)
    if (is_pass_matched === true) {
      response.status(200)
      response.send('Login success!')
    } else {
      response.status(400)
      response.send('Invalid password')
    }
  }
})

app.put('/change-password', async (request, response) => {
  const {username, oldPassword, newPassword} = request.body
  const res = `select * from user where username='${username}';`
  const Res = await db.get(res)
  const is_password_matched = await bcrypt.compare(oldPassword, Res.password)
  if (is_password_matched == true) {
    if (newPassword.length < 5) {
      response.status(400)
      response.send('Password is too short')
    } else {
      const encrtpted_pass = await bcrypt.hash(newPassword, 10)
      const queryy = `update user set password='${encrtpted_pass}' where username='${username}';`
      await db.run(queryy)
      response.status(200)
      response.send('Password updated')
    }
  } else {
    response.status(400)
    response.send('Invalid current password')
  }
})

module.exports = app
