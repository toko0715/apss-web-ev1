const express = require('express');
const router = express.Router();
const fs = require('fs');
const path = require('path');
const axios = require('axios');

const dataPath = path.join(__dirname, '../data/items.json');

// Funciones auxiliares para persistencia
const getItems = () => {
    try {
        const contenido = fs.readFileSync(dataPath, 'utf-8');
        return contenido ? JSON.parse(contenido) : [];
    } catch (e) {
        return [];
    }
};

const saveItems = (data) => {
    fs.writeFileSync(dataPath, JSON.stringify(data, null, 2));
};

// --- OPERACIONES CRUD ---

// 1. Listar todos (GET)
router.get('/items', (req, res) => {
    const items = getItems();
    res.json(items);
});

// 2. Obtener uno por ID (GET)
router.get('/items/:id', (req, res) => {
    const items = getItems();
    const item = items.find(i => i.id === parseInt(req.params.id));
    if (!item) return res.status(404).json({ error: 'Producto no encontrado' });
    res.json(item);
});

// 3. Crear nuevo (POST)
router.post('/items', (req, res) => {
    const { nombre, descripcion } = req.body;
    if (!nombre || !descripcion) {
        return res.status(400).json({ error: 'Datos inválidos: nombre y descripción requeridos' });
    }

    const items = getItems();
    const newItem = { id: Date.now(), nombre, descripcion };
    items.push(newItem);
    saveItems(items);
    res.status(201).json(newItem);
});

// 4. Actualizar (PUT)
router.put('/items/:id', (req, res) => {
    const items = getItems();
    const index = items.findIndex(i => i.id === parseInt(req.params.id));
    
    if (index === -1) return res.status(404).json({ error: 'No existe el ID' });

    const { nombre, descripcion } = req.body;
    items[index] = { ...items[index], nombre, descripcion };
    saveItems(items);
    res.json(items[index]);
});

// 5. Eliminar (DELETE)
router.delete('/items/:id', (req, res) => {
    let items = getItems();
    const existe = items.some(i => i.id === parseInt(req.params.id));
    
    if (!existe) return res.status(404).json({ error: 'ID no encontrado' });

    items = items.filter(i => i.id !== parseInt(req.params.id));
    saveItems(items);
    res.json({ mensaje: 'Eliminado correctamente' });
});

// --- CONSUMO API EXTERNA ---
router.get('/usuarios', async (req, res) => {
    try {
        const response = await axios.get('https://jsonplaceholder.typicode.com/users');
        const filtrados = response.data.map(u => ({
            nombre: u.name,
            email: u.email,
            ciudad: u.address.city
        }));
        res.json(filtrados);
    } catch (error) {
        res.status(500).json({ error: 'Error externo' });
    }
});

// Actualizar un registro (PUT)
router.put('/items/:id', (req, res) => {
    const items = getItems();
    const id = parseInt(req.params.id);
    const index = items.findIndex(i => i.id === id);

    if (index === -1) {
        return res.status(404).json({ error: 'Producto no encontrado' });
    }

    const { nombre, descripcion } = req.body;
    if (!nombre || !descripcion) {
        return res.status(400).json({ error: 'Datos inválidos' });
    }

    // Actualizamos el objeto manteniendo el mismo ID
    items[index] = { id, nombre, descripcion };
    saveItems(items);
    
    res.json(items[index]);
});

module.exports = router;