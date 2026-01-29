// importo express, es un framework para crear servidores web en node
//permite crear endpoint, manejar request y enviar espuestas
import express from "express";

// lo siguiente es un middleware para permitir peticiones desde otro origen
//sin CORS el navegador bloquea el fetch
import cors from "cors";

// permite leer variables desde un archivo .env
//para dar seguridad a datos sensibles como claves
import dotenv from "dotenv"

// SDK oficial de OpenAI para Node
// Encapsula llamadas HTTP complejas
// Te da métodos como chat.completions.create()
import OpenAI from "openai"

// carga sus valores em proccess.dotenv
// en el archivo .env tengo mi Api_key: safkashj este valor sensible lo accedo con proccess.env.Api_key Y SE CONFIGURA INICIALMENTE ASI:
dotenv.config();

//creo la instancia del servidor:
const app = express(); //app es ahora mi API

app.use(cors()) // permite peticiones desde cualquier origen, ideal para desarrollo. En produccion normalmente se restringe

app.use(express.json()) //lee el body de peticiones POST. Convierte JSON  a objeto JS



//crear un cliente de la ia
const client = new OpenAI({
    baseURL:process.env.API_URL,
    apiKey: process.env.API_KEY

})

app.post("/generate", async(req, res)=>{
    const {tags} = req.body;
    if(!tags||!Array.isArray(tags)|| tags.length === 0){
        return res.status(400).json({error:"Debes enviar un array de tags"});
    }

try{

    //prompt sistema
const systemPrompt = `eres un experto en crear textos cortos y atractivos para redes sociales. Genera un solo texto coherente, natural y de maximo 255 caracteres usando como inspiracion las etiquetas que te pasará el usuario. Nunca des explicaciones, saludos, ni pidas mas informacion, no se debe notar que eres una IA, responde exclusivamente el texto.`;



    //prompt usuario

    const userPrompt = `Crea un texto con estas tags: ${tags.join(", ")} `;
    
    
    //llamada a la IA
    const completion = await client.chat.completions.create({
        model:process.env.MODEL,
        messages: [
            {role:"system", content: systemPrompt},
            {role: "user", content: userPrompt}
        ]

    });

    //extraer texto 

    let text = completion.choices[0].message.content.trim();
    return res.json({text});


}catch(error){
        console.log(error);
        return res.status(500).json({
            error:"Error al generar el texto ",
            details: error.message
        })
    }



})

app.listen(3000, ()=> console.log("servidor funcionando en http://ocalhost:3000"))

