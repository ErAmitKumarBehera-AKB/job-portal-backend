import { populate } from "dotenv";
import {Application} from "../models/application.model.js";
import {Job} from "../models/job.model.js";

export const applyJob = async (req, res) => {
    try {
        const userId = req.id;
        const jobId = req.params.id;
        if (!jobId) {
            return res.status(400).json({
                message: "Job ID is required",
                success: false,
            });
        };

        // Check if the user had already applied for the job
        const existingApplication = await Application.findOne({ job: jobId, applicant: userId });
        if (existingApplication) {
            return res.status(400).json({
                message: "You have already applied for this job",
                success: false,
            });
        }

        // Check if the jobs exists
        const job = await Job.findById(jobId);
        if (!job) {
            return res.status(404).json({
                message: "Job not found",
                success: false,
            });
        };

        // Create a new application
        const newApplication = await Application.create({
            job: jobId,
            applicant: userId,
        });

        job.applications.push(newApplication._id);
        await job.save();
        return res.status(201).json({
            message: "Job Applied Successfully.",
            success: true,
        });
    } catch (error) {
        console.error("Error applying job:", error);
        return res.status(500).json({
            message: "Server error",
            success: false,
        });
    }
};
export const getAppliedJobs = async (req, res) => {
    try {
        const userId = req.id;
        const applications = await Application.find({ applicant: userId }).sort({ createdAt: -1 }).populate({ path: 'job', populate: { path: 'company', options:{sort: { createdAt: -1 }} } });
        if(!applications || applications.length === 0){
            return res.status(404).json({
                message: "No applied jobs found",
                success: false,
            });
        }
        return res.status(200).json({
            applications,
            success: true,
        });
    } catch (error) {
        console.error("Error fetching applied jobs:", error);
        return res.status(500).json({
            message: "Server error",
            success: false,
        });
    }
};

// admin dekhega kitna user apply kiye hain kisi job ke liye
export const getApplicants = async (req, res) => {
    try {
        const jobId = req.params.id;
        const job = await Job.findById(jobId).populate({
            path: 'applications',
            options:{ sort: { createdAt: -1 } },
            populate: { path: 'applicant',
            }
        });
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
        console.error("Error fetching applicants:", error);
        return res.status(500).json({
            message: "Server error",
            success: false,
        });
    }
};

export const updateStatus = async (req, res) => {
    try {
        const {status} = req.body;
        const applicationId = req.params.id;
        if(!status){
            return res.status(400).json({
                message: "Status is required",
                success: false,
            });
        };

        // find the application by applicant id
        const application = await Application.findOne({_id: applicationId});
        if(!application){
            return res.status(404).json({
                message: "Application not found",
                success: false,
            });
        };
        // Update the status
        application.status = status.toLowerCase();
        await application.save();
        return res.status(200).json({
            message: "Application status updated successfully",
            success: true,
        });

    } catch (error) {
        console.error("Error updating application status:", error);
        return res.status(500).json({
            message: "Server error",
            success: false,
        });
    }
};