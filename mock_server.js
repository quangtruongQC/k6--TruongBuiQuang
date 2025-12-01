
const express = require('express');

const app = express();

app.use(express.urlencoded({ extended: true }));



// Mock register page

app.get('/register', (req, res) => {

    res.send('<form><input name="__RequestVerificationToken" value="mocktoken"/></form>');

});



// Mock register action

app.post('/register', (req, res) => {

    res.status(200).send('User registered');

});



// Mock login page

app.get('/login', (req, res) => {

    res.send('<form><input name="__RequestVerificationToken" value="mocktoken"/></form>');

});



// Mock login action

app.post('/login', (req, res) => {

    res.status(200).send('User logged in');

});



// Mock product pages

app.get('/adidas-consortium-campus-80s-running-shoes', (req, res) => {

    res.send('<form><input name="__RequestVerificationToken" value="mocktoken"/></form>');

});



app.get('/nike-tailwind-loose-short-sleeve-running-shirt', (req, res) => {

    res.send('<form><input name="__RequestVerificationToken" value="mocktoken"/></form>');

});



// Mock add to cart

app.post('/addproducttocart/details/1/1', (req, res) => {

    res.status(200).send('Added to cart');

});



app.post('/addproducttocart/details/2/1', (req, res) => {

    res.status(200).send('Added to cart');

});



// Start server

app.listen(5000, () => console.log('Mock server running on http://localhost:5000'));