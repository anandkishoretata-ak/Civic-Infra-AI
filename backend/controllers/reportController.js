
import mongoose from "mongoose";
import Report from "../models/Report.js";

const ALLOWED_CATEGORIES = [
  "Pothole",
  "Drainage",
  "Garbage",
  "Streetlight",
  "Water Pipeline",
  "Other"
];

const ALLOWED_STATUSES = [
  "Pending",
  "In Progress",
  "Resolved"
];

const sendServerError = (res, error, message) => {
  console.error(message, error);

  return res.status(500).json({
    success: false,
    message
  });
};

// 1. Create a new infrastructure report
export const createReport = async (req, res) => {
  try {
    const title = req.body.title?.trim();
    const description = req.body.description?.trim();
    const category = req.body.category?.trim();

    // Required field validation
    if (!title || !description || !category) {
      return res.status(400).json({
        success: false,
        message: "Title, description and category are required."
      });
    }

    // Category validation
    if (!ALLOWED_CATEGORIES.includes(category)) {
      return res.status(400).json({
        success: false,
        message: "Invalid category. Please select a valid category."
      });
    }

    // Support different location field formats
    const address =
      req.body["location[address]"] ||
      req.body["location.address"] ||
      req.body.address ||
      (typeof req.body.location === "object"
        ? req.body.location?.address
        : "") ||
      "";

    const imageUrl = req.file
      ? `/uploads/${req.file.filename}`
      : "";

    const report = await Report.create({
      user: req.user._id,
      title,
      description,
      category,
      imageUrl,
      location: {
        address: typeof address === "string" ? address.trim() : ""
      }
    });

    return res.status(201).json({
      success: true,
      message: "Report submitted successfully.",
      report
    });

  } catch (error) {
    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: error.message
      });
    }

    return sendServerError(
      res,
      error,
      "Unable to create report."
    );
  }
};


// 2. Get reports with pagination, search and filters
export const getReports = async (req, res) => {
  try {
    let {
      page = "1",
      limit = "5",
      search = "",
      category,
      status
    } = req.query;

    // Pagination validation
    page = Number.parseInt(page, 10);
    limit = Number.parseInt(limit, 10);

    if (!Number.isInteger(page) || page < 1) {
      return res.status(400).json({
        success: false,
        message: "Page must be a positive integer."
      });
    }

    if (!Number.isInteger(limit) || limit < 1 || limit > 100) {
      return res.status(400).json({
        success: false,
        message: "Limit must be between 1 and 100."
      });
    }

    // Search validation
    if (typeof search !== "string") {
      return res.status(400).json({
        success: false,
        message: "Search must be a string."
      });
    }

    search = search.trim();

    // Category validation
    if (
      category &&
      !ALLOWED_CATEGORIES.includes(category)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid category filter."
      });
    }

    // Status validation
    if (
      status &&
      !ALLOWED_STATUSES.includes(status)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid status filter."
      });
    }

    const filter = {};

    if (search) {
      const safeSearch = search.replace(
        /[.*+?^${}()|[\]\\]/g,
        "\\$&"
      );

      filter.$or = [
        {
          title: {
            $regex: safeSearch,
            $options: "i"
          }
        },
        {
          description: {
            $regex: safeSearch,
            $options: "i"
          }
        }
      ];
    }

    if (category) {
      filter.category = category;
    }

    if (status) {
      filter.status = status;
    }

    // Citizens can only view their own reports
    if (req.user.role === "Citizen") {
      filter.user = req.user._id;
    }

    const skip = (page - 1) * limit;

    const [reports, totalReports] = await Promise.all([
      Report.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),

      Report.countDocuments(filter)
    ]);

    return res.status(200).json({
      success: true,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(totalReports / limit),
        totalReports,
        limit
      },
      filters: {
        search,
        category: category || "All",
        status: status || "All"
      },
      reports
    });

  } catch (error) {
    return sendServerError(
      res,
      error,
      "Unable to retrieve reports."
    );
  }
};


// 3. Update infrastructure report status
export const updateReportStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const status = req.body.status?.trim();

    // MongoDB ID validation
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid report ID."
      });
    }

    // Status validation
    if (!ALLOWED_STATUSES.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid status. Choose Pending, In Progress or Resolved."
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
        message: "Report not found."
      });
    }

    return res.status(200).json({
      success: true,
      message: "Report status updated successfully.",
      report
    });

  } catch (error) {
    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: error.message
      });
    }

    return sendServerError(
      res,
      error,
      "Unable to update report status."
    );
  }
};


// 4. Get dashboard statistics
export const getDashboardStats = async (req, res) => {
  try {
    const [
      totalReports,
      pendingReports,
      inProgressReports,
      resolvedReports,
      categoryStats
    ] = await Promise.all([
      Report.countDocuments(),
      Report.countDocuments({ status: "Pending" }),
      Report.countDocuments({ status: "In Progress" }),
      Report.countDocuments({ status: "Resolved" }),

      Report.aggregate([
        {
          $group: {
            _id: "$category",
            count: { $sum: 1 }
          }
        },
        {
          $sort: { count: -1 }
        }
      ])
    ]);

    return res.status(200).json({
      success: true,
      statistics: {
        totalReports,
        pendingReports,
        inProgressReports,
        resolvedReports,
        categoryStats
      }
    });

  } catch (error) {
    return sendServerError(
      res,
      error,
      "Unable to retrieve dashboard statistics."
    );
  }
};


// 5. Get logged-in citizen's own reports
export const getMyReports = async (req, res) => {
  try {
    const reports = await Report.find({
      user: req.user._id
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: reports.length,
      reports
    });

  } catch (error) {
    return sendServerError(
      res,
      error,
      "Unable to retrieve your reports."
    );
  }
};
