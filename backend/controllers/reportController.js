
import Report from "../models/Report.js";

// 1. Create a new infrastructure report with optional image
export const createReport = async (req, res) => {
  try {
    const { title, description, category } = req.body;

    if (!title || !description || !category) {
      return res.status(400).json({
        success: false,
        message: "Title, description and category are required"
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

    // Get uploaded image path
    const imageUrl = req.file
      ? `/uploads/${req.file.filename}`
      : "";

    // Save report in MongoDB
    const report = await Report.create({
      user: req.user._id,
      title,
      description,
      category,
      imageUrl,
      location: {
        address
      }
    });

    return res.status(201).json({
      success: true,
      message: "Report submitted successfully",
      report
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


// 2. Get reports with pagination, search and filters
export const getReports = async (req, res) => {
  try {
    let {
      page = 1,
      limit = 5,
      search = "",
      category,
      status
    } = req.query;

    page = Math.max(1, parseInt(page) || 1);
    limit = Math.min(100, Math.max(1, parseInt(limit) || 5));

    const filter = {};

    if (search.trim()) {
      const safeSearch = search.trim().replace(
        /[.*+?^${}()|[\]\\]/g,
        "\\$&"
      );

      filter.$or = [
        { title: { $regex: safeSearch, $options: "i" } },
        { description: { $regex: safeSearch, $options: "i" } }
      ];
    }

    if (category) {
      filter.category = category;
    }

    if (status) {
      filter.status = status;
    }

    // Citizens can only see their own reports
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

    res.status(200).json({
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

    res.status(200).json({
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
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


// 5. Get logged-in citizen's own reports
export const getMyReports = async (req, res) => {
  try {
    const reports = await Report.find({
      user: req.user._id
    }).sort({ createdAt: -1 });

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
