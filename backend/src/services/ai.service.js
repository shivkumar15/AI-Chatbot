const { GoogleGenAI } = require("@google/genai");

const ai = new GoogleGenAI({});
console.log("outside generateResponse")
const generateResponse = async(chatHistory)=>{
      const interaction = await ai.interactions.create({
      model: "gemini-3.5-flash-lite",
      input: chatHistory,
    });

   
    return interaction.output_text
}


module.exports = {
    generateResponse
}