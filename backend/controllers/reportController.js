
import Report from "../models/Report.js";

// 1. Create a new infrastructure report
export const createReport = async (req, res) => {
  try {
    const {
      title,
      description,
      category,
      imageUrl,
      location
    } = req.body;

    if (!title || !description || !category) {
      return res.status(400).json({
        success: false,
        message: "Title, description and category are required"
      });
    }

    const report = await Report.create({
      title,
      description,
      category,
      imageUrl,
      location
    });

    res.status(201).json({
      success: true,
      message: "Report submitted successfully",
      report
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


// 2. Get all infrastructure reports
export const getReports = async (req, res) => {
  try {
    const reports = await Report.find().sort({
      createdAt: -1
    });

    res.status(200).json({
      success: true,
      count: reports.length,
      reports
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


// 3. Update infrastructure report status
export const updateReportStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const allowedStatuses = [
      "Pending",
      "In Progress",
      "Resolved"
    ];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid status"
      });
    }

    const report = await Report.findByIdAndUpdate(
      id,
      { status },
      {
        new: true,
        runValidators: true
      }
    );

    if (!report) {
      return res.status(404).json({
        success: false,
        message: "Report not found"
      });
    }

    res.status(200).json({
      success: true,
      message: "Report status updated successfully",
      report
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
