import express from "express";
import bodyParser from "body-parser";
import axios from "axios";
import { fileURLToPath } from "url";
import { dirname } from "path";

const app = express();
const port = process.env.PORT || 3000;
const __dirname = dirname(fileURLToPath(import.meta.url));
app.set("views", __dirname + "/views")
app.use(bodyParser.urlencoded({ extended: true}));
app.use(express.static("public"))
app.set("view engine", "ejs");


app.get("/", async (req, res)=>{
    res.render("index.ejs")
})
app.post("/submit", async (req, res)=>{
    try{
        console.log(req.body);
        const city = req.body["city"];
        if(!city){
           return res.render("index.ejs", {
                error: "Enter a city here"
            })
        }
        const geoResponse = await axios.get(`https://geocoding-api.open-meteo.com/v1/search?name=${city}&count=1`);

        if(!geoResponse.data.results){
           return res.render("index.ejs", {
                error: "City not found"
            })
        }

        const latitude = geoResponse.data.results[0].latitude; //this get the ${city} latitude e.g lagos
        const longitude = geoResponse.data.results[0].longitude; //this get the ${city} longitude e.g lagos

        const response = await axios.get(`https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true&timezone=auto`)

        const result = response.data;

        res.render("index.ejs", {
            data: result,
            city
        })
    }
    catch(error){
        console.error("index.ejs", {
            error: "No weather data can be found"
        });
        res.render("index.ejs", {
            error: "No Internet Found"
        })
    }

})
app.listen(port, ()=>{
    console.log(`Server is running on: ${port}`)
})