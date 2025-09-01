require("./instrument.js");
require('dotenv').config()

const email= require ( '@sendgrid/mail' ); 
const Sentry = require("@sentry/node");
const express = require('express')
const cors = require('cors');

email. setApiKey (process.env.SENDGRID_API_KEY); 
const { PrismaClient } = require('./generated/prisma');
const { RENT_CONFIRMATION_TEMPLATE } = require("./utils/constants.js");

const prisma = new PrismaClient()

const app = express()
const port = 3001

app.use(cors());
app.use(express.json());

let cars = []

app.get('/cars', async (req, res) => {
  // irá  retornar uma lista de carros com status 200
  const allCars = await prisma.car.findMany()

  res.status(200).json(allCars)
})

app.post('/cars', async (req, res) => {
  console.log(req.body)
  const car = {
    name: req.body.name,
    category: req.body.category,
    seats: req.body.seats,
    price: req.body.price,
    transmission: req.body.transmission,
    fuel: req.body.fuel,
    image: req.body.image,
    available: req.body.available,
  }

  //irá adicionar um carro com status 201
  const newCar = await prisma.car.create({
    data: car
  })
  res.status(201).json(newCar)
})

app.delete('/cars/:id', async (req, res) => {
  try {
    const deleteCar = await prisma.car.delete({
      where: {
        id: req.params.id
      }
    })
  } catch (error) {
    res.status(404).json({ error: "Car not found" })
  }
})

app.put('/cars/:id', async (req, res) => {
  try {
    const updateCar = await prisma.car.update({
      where: {
        id: req.params.id
      },
      data: {
        name: req.body.name,
        category: req.body.category,
        seats: req.body.seats,
        price: req.body.price,
        transmission: req.body.transmission,
        fuel: req.body.fuel,
        image: req.body.image,
        available: req.body.available,
      }
    })

    res.status(200).json(updatedCar)
  } catch (error) {
    res.status(404).json({ error: "Car not found" })
  }
})

app.get("/debug-sentry", function mainHandler(req, res) {
  throw new Error("My first Sentry error!");
});

app.get('/send-email', async (req, res) => {
  const emailContent= { 
  to : 'guto.allm@gmail.com' , 
  from : 'guto.allm@gmail.com' , 
  subject : 'Enviando um e-mail usando o SendGrid' , 
  html :  RENT_CONFIRMATION_TEMPLATE , 
}; 

  try {
    await email.send(emailContent);
    res.status(200).json({ message: "E-mail enviado com sucesso!" });
  } catch (error) {
     res.status(500).json({ error: "Erro ao enviar e-mail" });
  }
})

Sentry.setupExpressErrorHandler(app);

app.listen(port, () => {
  console.log(`Example app listening on port ${port}`)
})
