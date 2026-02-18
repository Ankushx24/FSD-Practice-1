const express = require('express');
const mongoose = require('mongoose');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 6000;


app.use(express.json());



mongoose.connect(process.env.MONGO_URI)
.then(() => console.log("MongoDB Connected Successfully"))
.catch((error) => console.error("MongoDB Connection Failed:", error.message));



const employeeSchema = new mongoose.Schema({
    fullName: { 
        type: String, 
        required: true 
    },
    email: { 
        type: String, 
        required: true, 
        unique: true,
        lowercase: true
    },
    phoneNumber: { 
        type: String, 
        required: true 
    },
    department: { 
        type: String, 
        required: true,
        enum: ['HR', 'IT', 'Finance', 'Marketing', 'Sales', 'Other']
    },
    designation: { 
        type: String, 
        required: true 
    },
    salary: { 
        type: Number, 
        required: true,
        min: [0, 'Salary must be positive']
    },
    dateOfJoining: { 
        type: Date, 
        required: true 
    },
    employmentType: { 
        type: String,
        required: true,
        enum: ['Full-time', 'Part-time', 'Contract']
    },
    status: { 
        type: String,
        enum: ['Active', 'Inactive'],
        default: 'Active'
    }
}, { timestamps: true });

const Employee = mongoose.model('Employee', employeeSchema);

app.post('/employees', async (req, res) => {
    try {
        const employee = await Employee.create(req.body);
        res.status(201).json(employee);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

app.get('/employees', async (req, res) => {
    try {
        const employees = await Employee.find();
        res.status(200).json(employees);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.get('/employees/:id', async (req, res) => {
    try {
        const employee = await Employee.findById(req.params.id);

        if (!employee) {
            return res.status(404).json({ message: "Employee not found" });
        }

        res.status(200).json(employee);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.put('/employees/:id', async (req, res) => {
    try {
        const employee = await Employee.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );

        if (!employee) {
            return res.status(404).json({ message: "Employee not found" });
        }

        res.status(200).json(employee);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

app.delete('/employees/:id', async (req, res) => {
    try {
        const employee = await Employee.findByIdAndDelete(req.params.id);

        if (!employee) {
            return res.status(404).json({ message: "Employee not found" });
        }

        res.status(200).json({ message: "Employee deleted successfully" });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});


app.get('/employees/search/query', async (req, res) => {
    try {
        const { name, department } = req.query;

        let filter = {};

        if (name) {
            filter.fullName = { $regex: name, $options: 'i' };
        }

        if (department) {
            filter.department = department;
        }

        const employees = await Employee.find(filter);

        res.status(200).json(employees);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});


app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
