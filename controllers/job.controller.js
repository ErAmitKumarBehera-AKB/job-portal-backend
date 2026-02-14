import {Job} from "../models/job.model.js";

// admin post krega jobs
export const postJob = async (req, res) => {
    try {
        const { title, description, requirements, salary, location, jobType, experience, position, companyId } = req.body;
        const userId = req.id; // logged in userId

        if (!title || !description || !requirements || !salary || !location || !jobType || !experience || !position || !companyId) {
            return res.status(400).json({
                message: "Something is Missing! All fields are required",
                success: false,
            });
        };
        const job = await Job.create({
            title,
            description,
            requirements: requirements.split(','),
            salary: Number(salary),
            location,
            jobType,
            experienceLevel: experience,
            position,
            company: companyId,
            created_by: userId,
        });
        return res.status(201).json({
            message: "New job created successfully",
            job,
            success: true,
        });
    } catch (error) {
        console.error("Error posting job:", error);
        return res.status(500).json({
            message: "Server error",
            success: false,
        });
    }
};
export const getAllJobs = async (req, res) => {
    try {
        const keywords = req.query.keywords || "";
        const query = {
            $or: [
                { title: { $regex: keywords, $options: "i" } },
                { description: { $regex: keywords, $options: "i" } },
            ]
        };
        const jobs = await Job.find(query).populate("company").populate("created_by", "name email").sort({ createdAt: -1 });
        if (!jobs || jobs.length === 0) {
            return res.status(404).json({
                message: "No jobs found",
                success: false,
            });
        }
        return res.status(200).json({
            jobs,
            success: true,
        });
    } catch (error) {
        console.error("Error fetching jobs:", error);
        return res.status(500).json({
            message: "Server error",
            success: false,
        });
    }
};
// for student
export const getJobById = async (req, res) => {
    try {
        const jobId = req.params.id;
        const job = await Job.findById(jobId).populate("company").populate("created_by", "name email").sort({ createdAt: -1 });
        if (!job) {
            return res.status(404).json({
                message: "Job not found",
                success: false,
            });
        }
        return res.status(200).json({
            job,
            success: true,
        });
    } catch (error) {
        console.error("Error fetching job by ID:", error);
        return res.status(500).json({
            message: "Server error",
            success: false,
        });
    }
};

// admin kitne job update kiya hai abhi tak
export const getAdminJobs = async (req, res) => {
    try {
        const adminId = req.id; // logged in admin userId
        const jobs = await Job.find({ created_by: adminId }).populate("company").populate("created_by", "name email").sort({ createdAt: -1 });
        if (!jobs || jobs.length === 0) {
            return res.status(404).json({
                message: "No jobs found for this admin",
                success: false,
            });
        }
        return res.status(200).json({
            jobs,
            success: true,
        });
    } catch (error) {
        console.error("Error fetching admin jobs:", error);
        return res.status(500).json({
            message: "Server error",
            success: false,
        });
    }
};