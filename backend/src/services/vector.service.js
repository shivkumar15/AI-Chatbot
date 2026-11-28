const { Pinecone } = require('@pinecone-database/pinecone');

const pc = new Pinecone(); // reads PINECONE_API_KEY

// Make sure this index name matches your new 768-dimension dense vector index in Pinecone
const chatGptIndex = pc.index("chatgpt-vectors");

async function createMemory({ vectors, metadata, messageId }) {
    await chatGptIndex.upsert({
        records: [{
            id: String(messageId),
            values: vectors,
            metadata
        }]
    });
}

async function queryMemory({ queryVector, limit = 5, metadata }) {
    const data = await chatGptIndex.query({
        vector: queryVector,
        topK: limit,
        filter: metadata || undefined,
        includeMetadata: true
    });

    return data.matches;
}

module.exports = { createMemory, queryMemory };