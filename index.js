const express = require('express')
const dotenv = require('dotenv')
dotenv.config()
const cors = require('cors')

const app = express()
const port = process.env.PORT || 5000
const { MongoClient, ServerApiVersion, ObjectId } = require('mongodb');

// Middleware
app.use(cors())
app.use(express.json())


const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASS}@recipe-book-cl.ihpaoc7.mongodb.net/?retryWrites=true&w=majority&appName=recipe-book-cl`;
const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  }
});

async function run() {
  try {
    await client.connect();

    const recipeCollection = client.db('recipe-book-cl').collection('recipes');
    const userCollection = client.db('recipe-book-cl').collection('users'); 
    
    app.get('/recipes',async(req,res)=>{
        const result = await recipeCollection.find().toArray();
        res.send(result);
    })
    app.get('/recipes/:id',async(req,res)=>{
        const id = req.params.id;
        const query = {_id: new ObjectId(id)};
        const result = await recipeCollection.findOne(query);
        // console.log(result);
        res.send(result);
    })
    app.get('/recipes/user/:email',async(req,res)=>{
        const email = req.params.email.toLowerCase();
        console.log(email);
        const query = {'user.email': email};
        const result = await recipeCollection.find(query).toArray();
        res.send(result);
    })
    app.post('/recipes',async(req,res)=>{
        const recipe = req.body;
        // console.log('Adding new recipe:', recipe);
        const result = await recipeCollection.insertOne(recipe);
        res.send(result);
    })
    app.patch('/recipes/:id',async(req,res)=>{
        const id = req.params.id;
        const updatedRecipe = req.body;
        const result = await recipeCollection.updateOne({ _id: new ObjectId (id) }, { $set: updatedRecipe });
        res.send(result);
    })
    app.put('/recipes/:id', async (req, res) => {
    try {
        const id = req.params.id;
        const newRecipeData = req.body;

        const query = { _id: new ObjectId(id) };
        const result = await recipeCollection.replaceOne(query, newRecipeData);

        res.send(result);
    } catch (error) {
        console.error('Error replacing recipe:', error);
        res.status(500).send({ message: 'Failed to replace recipe' });
    }
});
    app.delete('/recipes/:id',async(req,res)=>{
        const id = req.params.id;
        // console.log('Deleting recipe with id:', id);
        const result = await recipeCollection.deleteOne({ _id: new ObjectId(id) });
        res.send(result);
    })

    // Send a ping to confirm a successful connection
    await client.db("admin").command({ ping: 1 });
    console.log("Pinged your deployment. You successfully connected to MongoDB!");
  } finally {
    // Ensures that the client will close when you finish/error
    // client.close();
  }
}
run().catch(console.dir);

// Example route
app.get('/', (req, res) => {
  res.send('Hello World!')
})

app.listen(port, () => {
  console.log(`Example app listening on port ${port}`)
}) 