const SamuhikPooja = require('../models/samuhikPoojaModel');
const SamuhikPujaBooking = require('../models/samuhikPujaBooking');
const SamuhikPujaCategory = require('../models/samuhikPujaCategoryModel');
const path = require('path');
const fs = require('fs').promises;
const { v4: uuidv4 } = require('uuid');

// Helper function to handle file uploads
const saveUploadedFile = async (file) => {
    try {
        const uploadDir = path.join(__dirname, '../uploads/samuhik-pooja');
        await fs.mkdir(uploadDir, { recursive: true });

        const filename = `${Date.now()}-${Math.floor(Math.random() * 1000000)}-${file.originalname}`;
        const filepath = path.join(uploadDir, filename);

        await fs.writeFile(filepath, file.buffer);
        return `/uploads/samuhik-pooja/${filename}`;
    } catch (error) {
        console.error('File upload error:', error);
        throw new Error('File upload failed');
    }
};

// Get all Samuhik Poojas
const getAllSamuhikPoojas = async (req, res) => {
    try {
        const { page = 1, limit = 10, isActive, search } = req.query;
        const query = {};

        // Filter by active status
        if (isActive !== undefined) {
            query.isActive = isActive === 'true';
        }

        const categories = req.query.categories
        ? req.query.categories.split(",")
        : [];

        const minPrice = req.query.minPrice ? parseInt(req.query.minPrice) : null;
        const maxPrice = req.query.maxPrice ? parseInt(req.query.maxPrice) : null;

        // Search functionality
        if (search) {
            const searchRegex = new RegExp(search, "i");
            query.$or = [
                { title: searchRegex },
                { titlehindi: searchRegex },
                { smallHeading: searchRegex },
                { smallHeadingHindi: searchRegex },
                { shortDescription: searchRegex },
                { shortDescriptionHindi: searchRegex }
            ];
        }

        if (categories.length > 0) {
            query.category = { $in: categories };
        }

        // 💰 PRICE FILTER
        if (minPrice !== null && maxPrice !== null) {
            query.price = { $gte: minPrice, $lte: maxPrice };
        }

        let locations = [];

        if (req.query.location) {
            locations = req.query.location.split(",");
        }

        if (locations.length > 0) {
            const locationRegex = new RegExp(locations.join("|"), "i");

            query.$or = [
                { location: locationRegex },
                { locationHindi: locationRegex }
            ];
        }

        const skip = (parseInt(page) - 1) * parseInt(limit);

        const samuhikPoojas = await SamuhikPooja.find(query)
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(parseInt(limit));

        const total = await SamuhikPooja.countDocuments(query);

        res.json({
            status: 'success',
            data: samuhikPoojas,
            pagination: {
                currentPage: parseInt(page),
                totalPages: Math.ceil(total / parseInt(limit)),
                totalItems: total,
                itemsPerPage: parseInt(limit)
            }
        });
    } catch (error) {
        console.error('Error fetching Samuhik Poojas:', error);
        res.status(500).json({
            status: 'error',
            message: 'Failed to fetch Samuhik Poojas',
            error: error.message
        });
    }
};

// Get single Samuhik Pooja by ID
const getSamuhikPoojaById = async (req, res) => {
    try {
        const samuhikPooja = await SamuhikPooja.findById(req.params.id);

        if (!samuhikPooja) {
            return res.status(404).json({
                status: 'error',
                message: 'Samuhik Pooja not found'
            });
        }

        // Increment view count
        samuhikPooja.viewCount += 1;
        await samuhikPooja.save();

        res.json({
            status: 'success',
            data: samuhikPooja
        });
    } catch (error) {
        console.error('Error fetching Samuhik Pooja:', error);
        res.status(500).json({
            status: 'error',
            message: 'Failed to fetch Samuhik Pooja',
            error: error.message
        });
    }
};

// Create new Samuhik Pooja
const createSamuhikPooja = async (req, res) => {
    try {
        const {
            smallHeading,
            smallHeadingHindi,
            title,
            titleHindi,
            category,
            shortDescription,
            shortDescriptionHindi,
            fullDescription,
            fullDescriptionHindi,
            location,
            locationHindi,
            tihi,
            tihiHindi,
            eventDate,
            eventTime,
            totalMembers,
            discountType,
            discountValue,
            personPricing,
            offerings
        } = req.body;

        // Validate required fields
        if (!smallHeading || !title || !shortDescription || !fullDescription || !eventDate || !eventTime) {
            return res.status(400).json({
                status: 'error',
                message: 'Required fields are missing'
            });
        }

        // Handle file uploads
        const mediaFiles = [];
        let videoFile = '';

        if (req.files) {
            // Process all uploaded files
            for (const file of req.files) {
                if (file.fieldname === 'mediaFiles') {
                    const filePath = await saveUploadedFile(file);
                    mediaFiles.push(filePath);
                } else if (file.fieldname === 'videoFile') {
                    videoFile = await saveUploadedFile(file);
                }
            }
        }

        // Parse person pricing if it's a string
        let parsedPersonPricing = [];
        if (personPricing) {
            parsedPersonPricing = typeof personPricing === 'string'
                ? JSON.parse(personPricing)
                : personPricing;

            // Process person pricing images if they exist
            if (req.files) {
                for (const file of req.files) {
                    if (file.fieldname.startsWith('pricingImage_')) {
                        const index = parseInt(file.fieldname.split('_')[1]);
                        if (parsedPersonPricing[index]) {
                            const imagePath = await saveUploadedFile(file);
                            parsedPersonPricing[index].image = imagePath;
                        }
                    }
                }
            }
        }

        // Parse offerings and handle offering images
        let parsedOfferings = [];
        if (offerings) {
            parsedOfferings = typeof offerings === 'string'
                ? JSON.parse(offerings)
                : offerings;

            // Process offering images if they exist
            if (req.files) {
                for (const file of req.files) {
                    if (file.fieldname.startsWith('offeringImage_')) {
                        const index = parseInt(file.fieldname.split('_')[1]);
                        if (parsedOfferings[index]) {
                            const imagePath = await saveUploadedFile(file);
                            parsedOfferings[index].image = imagePath;
                        }
                    }
                }
            }
        }

        const samuhikPoojaData = {
            smallHeading,
            smallHeadingHindi: smallHeadingHindi || '',
            title,
            titleHindi: titleHindi || '',
            category: (category && category.trim() !== '') ? category : undefined,
            shortDescription,
            shortDescriptionHindi: shortDescriptionHindi || '',
            fullDescription,
            fullDescriptionHindi: fullDescriptionHindi || '',
            location: location || '',
            locationHindi: locationHindi || '',
            tihi: tihi || '',
            tihiHindi: tihiHindi || '',
            eventDate: new Date(eventDate),
            eventTime,
            totalMembers: parseInt(totalMembers) || 1,
            seatsLeft: parseInt(totalMembers) || 1,
            mediaFiles,
            videoFile,
            discountType: discountType || 'percent',
            discountValue: parseFloat(discountValue) || 0,
            personPricing: parsedPersonPricing,
            offerings: parsedOfferings
        };

        const samuhikPooja = new SamuhikPooja(samuhikPoojaData);
        await samuhikPooja.save();

        res.status(201).json({
            status: 'success',
            message: 'Samuhik Pooja created successfully',
            data: samuhikPooja
        });

    } catch (error) {
        console.error('Error creating Samuhik Pooja:', error);
        res.status(500).json({
            status: 'error',
            message: 'Failed to create Samuhik Pooja',
            error: error.message
        });
    }
};

// Update Samuhik Pooja
const updateSamuhikPooja = async (req, res) => {
    try {
        const samuhikPooja = await SamuhikPooja.findById(req.params.id);

        if (!samuhikPooja) {
            return res.status(404).json({
                status: 'error',
                message: 'Samuhik Pooja not found'
            });
        }

        const {
            smallHeading,
            smallHeadingHindi,
            title,
            titleHindi,
            shortDescription,
            shortDescriptionHindi,
            fullDescription,
            fullDescriptionHindi,
            location,
            locationHindi,
            tihi,
            tihiHindi,
            eventDate,
            eventTime,
            totalMembers,
            discountType,
            discountValue,
            personPricing,
            offerings,
            category,
            isActive
        } = req.body;

        // Update basic fields
        if (smallHeading) samuhikPooja.smallHeading = smallHeading;
        if (smallHeadingHindi !== undefined) samuhikPooja.smallHeadingHindi = smallHeadingHindi;
        if (title) samuhikPooja.title = title;
        if (titleHindi !== undefined) samuhikPooja.titleHindi = titleHindi;
        if (shortDescription) samuhikPooja.shortDescription = shortDescription;
        if (shortDescriptionHindi !== undefined) samuhikPooja.shortDescriptionHindi = shortDescriptionHindi;
        if (fullDescription) samuhikPooja.fullDescription = fullDescription;
        if (fullDescriptionHindi !== undefined) samuhikPooja.fullDescriptionHindi = fullDescriptionHindi;
        if (location !== undefined) samuhikPooja.location = location;
        if (locationHindi !== undefined) samuhikPooja.locationHindi = locationHindi;
        if (tihi !== undefined) samuhikPooja.tihi = tihi;
        if (tihiHindi !== undefined) samuhikPooja.tihiHindi = tihiHindi;
        if (eventDate) samuhikPooja.eventDate = new Date(eventDate);
        if (eventTime) samuhikPooja.eventTime = eventTime;
        if (totalMembers) samuhikPooja.totalMembers = parseInt(totalMembers);
        if (discountType) samuhikPooja.discountType = discountType;
        if (discountValue !== undefined) samuhikPooja.discountValue = parseFloat(discountValue);
        if (isActive !== undefined) samuhikPooja.isActive = isActive;
        if (category !== undefined) {
            samuhikPooja.category = (category && category.trim() !== '') ? category : undefined;
        }

        // Handle new file uploads
        if (req.files) {
            const newMediaFiles = [];

            for (const file of req.files) {
                if (file.fieldname === 'mediaFiles') {
                    const filePath = await saveUploadedFile(file);
                    newMediaFiles.push(filePath);
                } else if (file.fieldname === 'videoFile') {
                    samuhikPooja.videoFile = await saveUploadedFile(file);
                }
            }

            if (newMediaFiles.length > 0) {
                samuhikPooja.mediaFiles = [...samuhikPooja.mediaFiles, ...newMediaFiles];
            }
        }

        // Update person pricing
        if (personPricing) {
            const parsedPersonPricing = typeof personPricing === 'string'
                ? JSON.parse(personPricing)
                : personPricing;

            // Process person pricing images if they exist
            if (req.files) {
                for (const file of req.files) {
                    if (file.fieldname.startsWith('pricingImage_')) {
                        const index = parseInt(file.fieldname.split('_')[1]);
                        if (parsedPersonPricing[index]) {
                            const imagePath = await saveUploadedFile(file);
                            parsedPersonPricing[index].image = imagePath;
                        }
                    }
                }
            }

            samuhikPooja.personPricing = parsedPersonPricing;
        }

        // Update offerings and handle offering images
        if (offerings) {
            const parsedOfferings = typeof offerings === 'string'
                ? JSON.parse(offerings)
                : offerings;

            // Process offering images if they exist
            if (req.files) {
                for (const file of req.files) {
                    if (file.fieldname.startsWith('offeringImage_')) {
                        const index = parseInt(file.fieldname.split('_')[1]);
                        if (parsedOfferings[index]) {
                            const imagePath = await saveUploadedFile(file);
                            parsedOfferings[index].image = imagePath;
                        }
                    }
                }
            }

            samuhikPooja.offerings = parsedOfferings;
        }

        await samuhikPooja.save();

        res.json({
            status: 'success',
            message: 'Samuhik Pooja updated successfully',
            data: samuhikPooja
        });

    } catch (error) {
        console.error('Error updating Samuhik Pooja:', error);
        res.status(500).json({
            status: 'error',
            message: 'Failed to update Samuhik Pooja',
            error: error.message
        });
    }
};

// Delete Samuhik Pooja
const deleteSamuhikPooja = async (req, res) => {
    try {
        const samuhikPooja = await SamuhikPooja.findById(req.params.id);

        if (!samuhikPooja) {
            return res.status(404).json({
                status: 'error',
                message: 'Samuhik Pooja not found'
            });
        }

        // Delete associated files
        const filesToDelete = [
            ...samuhikPooja.mediaFiles,
            samuhikPooja.videoFile,
            ...samuhikPooja.offerings.map(offering => offering.image)
        ].filter(Boolean);

        for (const filePath of filesToDelete) {
            try {
                const fullPath = path.join(__dirname, '..', filePath);
                await fs.unlink(fullPath);
            } catch (fileError) {
                console.warn('Could not delete file:', filePath, fileError.message);
            }
        }

        await SamuhikPooja.findByIdAndDelete(req.params.id);

        res.json({
            status: 'success',
            message: 'Samuhik Pooja deleted successfully'
        });

    } catch (error) {
        console.error('Error deleting Samuhik Pooja:', error);
        res.status(500).json({
            status: 'error',
            message: 'Failed to delete Samuhik Pooja',
            error: error.message
        });
    }
};

// Toggle active status
const toggleActiveStatus = async (req, res) => {
    try {
        const samuhikPooja = await SamuhikPooja.findById(req.params.id);

        if (!samuhikPooja) {
            return res.status(404).json({
                status: 'error',
                message: 'Samuhik Pooja not found'
            });
        }

        samuhikPooja.isActive = !samuhikPooja.isActive;
        await samuhikPooja.save();

        res.json({
            status: 'success',
            message: `Samuhik Pooja ${samuhikPooja.isActive ? 'activated' : 'deactivated'} successfully`,
            data: samuhikPooja
        });

    } catch (error) {
        console.error('Error toggling active status:', error);
        res.status(500).json({
            status: 'error',
            message: 'Failed to toggle active status',
            error: error.message
        });
    }
};

// CRUD operations for person pricing
const addPersonPricing = async (req, res) => {
    try {
        const samuhikPooja = await SamuhikPooja.findById(req.params.id);

        if (!samuhikPooja) {
            return res.status(404).json({
                status: 'error',
                message: 'Samuhik Pooja not found'
            });
        }

        const { person, price, description, descriptionhindi } = req.body;

        if (!person || !price || !description) {
            return res.status(400).json({
                status: 'error',
                message: 'Person, price, and description are required'
            });
        }

        const newPricing = {
            person: parseInt(person),
            price: parseFloat(price),
            description,
            descriptionhindi: descriptionhindi || ''
        };

        await samuhikPooja.addPersonPricing(newPricing);

        res.json({
            status: 'success',
            message: 'Person pricing added successfully',
            data: samuhikPooja
        });

    } catch (error) {
        console.error('Error adding person pricing:', error);
        res.status(500).json({
            status: 'error',
            message: 'Failed to add person pricing',
            error: error.message
        });
    }
};

const updatePersonPricing = async (req, res) => {
    try {
        const samuhikPooja = await SamuhikPooja.findById(req.params.id);

        if (!samuhikPooja) {
            return res.status(404).json({
                status: 'error',
                message: 'Samuhik Pooja not found'
            });
        }

        const { pricingId } = req.params;
        const { person, price, description, descriptionhindi } = req.body;

        const updateData = {};
        if (person) updateData.person = parseInt(person);
        if (price) updateData.price = parseFloat(price);
        if (description) updateData.description = description;
        if (descriptionhindi !== undefined) updateData.descriptionhindi = descriptionhindi;

        await samuhikPooja.updatePersonPricing(pricingId, updateData);

        res.json({
            status: 'success',
            message: 'Person pricing updated successfully',
            data: samuhikPooja
        });

    } catch (error) {
        console.error('Error updating person pricing:', error);
        res.status(500).json({
            status: 'error',
            message: 'Failed to update person pricing',
            error: error.message
        });
    }
};

const removePersonPricing = async (req, res) => {
    try {
        const samuhikPooja = await SamuhikPooja.findById(req.params.id);

        if (!samuhikPooja) {
            return res.status(404).json({
                status: 'error',
                message: 'Samuhik Pooja not found'
            });
        }

        const { pricingId } = req.params;

        // Ensure at least one pricing remains
        if (samuhikPooja.personPricing.length <= 1) {
            return res.status(400).json({
                status: 'error',
                message: 'Cannot remove the last person pricing. At least one pricing must exist.'
            });
        }

        await samuhikPooja.removePersonPricing(pricingId);

        res.json({
            status: 'success',
            message: 'Person pricing removed successfully',
            data: samuhikPooja
        });

    } catch (error) {
        console.error('Error removing person pricing:', error);
        res.status(500).json({
            status: 'error',
            message: 'Failed to remove person pricing',
            error: error.message
        });
    }
};

// CRUD operations for offerings
const addOffering = async (req, res) => {
    try {
        const samuhikPooja = await SamuhikPooja.findById(req.params.id);

        if (!samuhikPooja) {
            return res.status(404).json({
                status: 'error',
                message: 'Samuhik Pooja not found'
            });
        }

        const { name, namehindi, price, description, descriptionhindi } = req.body;

        if (!name || !price || !description) {
            return res.status(400).json({
                status: 'error',
                message: 'Name, price, and description are required'
            });
        }

        let imagePath = '';
        if (req.file) {
            imagePath = await saveUploadedFile(req.file);
        }

        const newOffering = {
            image: imagePath,
            name,
            namehindi: namehindi || '',
            price: parseFloat(price),
            description,
            descriptionhindi: descriptionhindi || ''
        };

        await samuhikPooja.addOffering(newOffering);

        res.json({
            status: 'success',
            message: 'Offering added successfully',
            data: samuhikPooja
        });

    } catch (error) {
        console.error('Error adding offering:', error);
        res.status(500).json({
            status: 'error',
            message: 'Failed to add offering',
            error: error.message
        });
    }
};

const updateOffering = async (req, res) => {
    try {
        const samuhikPooja = await SamuhikPooja.findById(req.params.id);

        if (!samuhikPooja) {
            return res.status(404).json({
                status: 'error',
                message: 'Samuhik Pooja not found'
            });
        }

        const { offeringId } = req.params;
        const { name, namehindi, price, description, descriptionhindi } = req.body;

        const updateData = {};
        if (name) updateData.name = name;
        if (namehindi !== undefined) updateData.namehindi = namehindi;
        if (price) updateData.price = parseFloat(price);
        if (description) updateData.description = description;
        if (descriptionhindi !== undefined) updateData.descriptionhindi = descriptionhindi;

        if (req.file) {
            updateData.image = await saveUploadedFile(req.file);
        }

        await samuhikPooja.updateOffering(offeringId, updateData);

        res.json({
            status: 'success',
            message: 'Offering updated successfully',
            data: samuhikPooja
        });

    } catch (error) {
        console.error('Error updating offering:', error);
        res.status(500).json({
            status: 'error',
            message: 'Failed to update offering',
            error: error.message
        });
    }
};

const removeOffering = async (req, res) => {
    try {
        const samuhikPooja = await SamuhikPooja.findById(req.params.id);

        if (!samuhikPooja) {
            return res.status(404).json({
                status: 'error',
                message: 'Samuhik Pooja not found'
            });
        }

        const { offeringId } = req.params;

        const offering = samuhikPooja.offerings.id(offeringId);
        if (offering && offering.image) {
            try {
                const fullPath = path.join(__dirname, '..', offering.image);
                await fs.unlink(fullPath);
            } catch (fileError) {
                console.warn('Could not delete offering image:', offering.image, fileError.message);
            }
        }

        await samuhikPooja.removeOffering(offeringId);

        res.json({
            status: 'success',
            message: 'Offering removed successfully',
            data: samuhikPooja
        });

    } catch (error) {
        console.error('Error removing offering:', error);
        res.status(500).json({
            status: 'error',
            message: 'Failed to remove offering',
            error: error.message
        });
    }
};

// Get statistics
const getSamuhikPoojaStats = async (req, res) => {
    try {
        const totalCount = await SamuhikPooja.countDocuments();
        const activeCount = await SamuhikPooja.countDocuments({ isActive: true });
        const upcomingCount = await SamuhikPooja.countDocuments({
            eventDate: { $gte: new Date() },
            isActive: true
        });

        const totalViews = await SamuhikPooja.aggregate([
            { $group: { _id: null, totalViews: { $sum: "$viewCount" } } }
        ]);

        const totalParticipants = await SamuhikPooja.aggregate([
            { $group: { _id: null, totalParticipants: { $sum: "$participantCount" } } }
        ]);

        res.json({
            status: 'success',
            data: {
                totalCount,
                activeCount,
                inactiveCount: totalCount - activeCount,
                upcomingCount,
                totalViews: totalViews[0]?.totalViews || 0,
                totalParticipants: totalParticipants[0]?.totalParticipants || 0
            }
        });

    } catch (error) {
        console.error('Error getting Samuhik Pooja stats:', error);
        res.status(500).json({
            status: 'error',
            message: 'Failed to get statistics',
            error: error.message
        });
    }
};

// ==================== BOOKING MANAGEMENT ====================

// Create a new booking
const createSamuhikPujaBooking = async (req, res) => {
    try {
        const {
            userUid,
            userMobile,
            userName,
            userEmail,
            samuhikPujaId,
            samuhikPujaTitle,
            packageName,
            personCount,
            packagePrice,
            selectedOfferings,
            memberNames,
            gotra,
            dontKnowGotra,
            whatsappNumber,
            wantsBlessingBox,
            blessingBoxAddressId,
            totalAmount,
            paymentId,
            receiptId,
            orderId,
            paymentMethod,
            paymentStatus,
            bookingStatus,
            specialNotes,
            pujaDate,
            pujaTime
        } = req.body;

        const uid = uuidv4();
        // Validate required fields
        if (!uid || !userUid || !userMobile || !samuhikPujaId || !samuhikPujaTitle ||
            !personCount || !totalAmount || !paymentId) {
            return res.status(400).json({
                status: 'error',
                message: 'Required fields are missing'
            });
        }

        // Check if booking ID already exists
        const existingBooking = await SamuhikPujaBooking.findOne({ uid });
        if (existingBooking) {
            return res.status(400).json({
                status: 'error',
                message: 'Booking ID already exists'
            });
        }

        // Create booking
        const booking = new SamuhikPujaBooking({
            uid,
            userUid,
            userMobile,
            userName: userName || '',
            userEmail: userEmail || '',
            samuhikPujaId,
            samuhikPujaTitle,
            packageName: packageName || '',
            personCount,
            packagePrice: packagePrice || 0,
            selectedOfferings: selectedOfferings || [],
            memberNames: memberNames || [],
            gotra: gotra || '',
            dontKnowGotra: dontKnowGotra || false,
            whatsappNumber: whatsappNumber || '',
            wantsBlessingBox: wantsBlessingBox || false,
            blessingBoxAddressId: blessingBoxAddressId ? blessingBoxAddressId : null,
            totalAmount,
            paymentId,
            receiptId,
            orderId,
            specialNotes,
            paymentMethod: paymentMethod || 'online',
            paymentStatus: paymentStatus || 'paid',
            bookingStatus: bookingStatus || 'confirmed',
            pujaDate: pujaDate || null,
            pujaTime: pujaTime || ''
        });

        await booking.save();

        console.log('✅ Samuhik Puja booking created successfully:', booking.uid);

        res.status(201).json({
            status: 'success',
            message: 'Booking created successfully',
            data: booking
        });

    } catch (error) {
        console.error('❌ Error creating Samuhik Puja booking:', error);
        res.status(500).json({
            status: 'error',
            message: 'Failed to create booking',
            error: error.message
        });
    }
};

// Get all bookings with pagination and filters
const getAllSamuhikPujaBookings = async (req, res) => {
    try {
        const {
            page = 1,
            limit = 10,
            bookingStatus,
            paymentStatus,
            userMobile,
            userUid,
            samuhikPujaId
        } = req.query;

        const query = { isActive: true };

        if (bookingStatus) query.bookingStatus = bookingStatus;
        if (paymentStatus) query.paymentStatus = paymentStatus;
        if (userMobile) query.userMobile = userMobile;
        if (userUid) query.userUid = userUid;
        if (samuhikPujaId) query.samuhikPujaId = samuhikPujaId;

        const skip = (parseInt(page) - 1) * parseInt(limit);

        const bookings = await SamuhikPujaBooking.find(query)
            .populate('samuhikPujaId')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(parseInt(limit));

        const total = await SamuhikPujaBooking.countDocuments(query);

        res.json({
            status: 'success',
            data: bookings,
            pagination: {
                currentPage: parseInt(page),
                totalPages: Math.ceil(total / parseInt(limit)),
                totalItems: total,
                itemsPerPage: parseInt(limit)
            }
        });
    } catch (error) {
        console.error('Error fetching bookings:', error);
        res.status(500).json({
            status: 'error',
            message: 'Failed to fetch bookings',
            error: error.message
        });
    }
};

// Get booking by ID
const getSamuhikPujaBookingById = async (req, res) => {
    try {
        const booking = await SamuhikPujaBooking.findOne({
            uid: req.params.id,
            isActive: true
        }).populate('samuhikPujaId');

        if (!booking) {
            return res.status(404).json({
                status: 'error',
                message: 'Booking not found'
            });
        }

        res.json({
            status: 'success',
            data: booking
        });
    } catch (error) {
        console.error('Error fetching booking:', error);
        res.status(500).json({
            status: 'error',
            message: 'Failed to fetch booking',
            error: error.message
        });
    }
};

// Get bookings by user UID
const getSamuhikPujaBookingsByUser = async (req, res) => {
    try {
        const bookings = await SamuhikPujaBooking.find({
            userUid: req.params.userUid,
            isActive: true
        })
            .populate('samuhikPujaId')
            .sort({ createdAt: -1 });

        res.json({
            status: 'success',
            data: bookings
        });
    } catch (error) {
        console.error('Error fetching user bookings:', error);
        res.status(500).json({
            status: 'error',
            message: 'Failed to fetch user bookings',
            error: error.message
        });
    }
};

// Update booking status
const updateSamuhikPujaBookingStatus = async (req, res) => {
    try {
        const { bookingStatus } = req.body;

        const booking = await SamuhikPujaBooking.findOne({
            uid: req.params.id,
            isActive: true
        });

        if (!booking) {
            return res.status(404).json({
                status: 'error',
                message: 'Booking not found'
            });
        }

        booking.bookingStatus = bookingStatus;

        if (bookingStatus === 'completed') {
            booking.completedAt = new Date();
        } else if (bookingStatus === 'cancelled') {
            booking.cancelledAt = new Date();
            if (req.body.cancellationReason) {
                booking.cancellationReason = req.body.cancellationReason;
            }
        }

        await booking.save();

        res.json({
            status: 'success',
            message: 'Booking status updated successfully',
            data: booking
        });
    } catch (error) {
        console.error('Error updating booking status:', error);
        res.status(500).json({
            status: 'error',
            message: 'Failed to update booking status',
            error: error.message
        });
    }
};

// Delete booking (soft delete)
const deleteSamuhikPujaBooking = async (req, res) => {
    try {
        const booking = await SamuhikPujaBooking.findOne({ uid: req.params.id });

        if (!booking) {
            return res.status(404).json({
                status: 'error',
                message: 'Booking not found'
            });
        }

        booking.isActive = false;
        await booking.save();

        res.json({
            status: 'success',
            message: 'Booking deleted successfully'
        });
    } catch (error) {
        console.error('Error deleting booking:', error);
        res.status(500).json({
            status: 'error',
            message: 'Failed to delete booking',
            error: error.message
        });
    }
};

// Get booking statistics
const getSamuhikPujaBookingStats = async (req, res) => {
    try {
        const totalBookings = await SamuhikPujaBooking.countDocuments({ isActive: true });
        const confirmedBookings = await SamuhikPujaBooking.countDocuments({
            bookingStatus: 'confirmed',
            isActive: true
        });
        const completedBookings = await SamuhikPujaBooking.countDocuments({
            bookingStatus: 'completed',
            isActive: true
        });
        const cancelledBookings = await SamuhikPujaBooking.countDocuments({
            bookingStatus: 'cancelled',
            isActive: true
        });

        const totalRevenue = await SamuhikPujaBooking.aggregate([
            { $match: { paymentStatus: 'paid', isActive: true } },
            { $group: { _id: null, total: { $sum: '$totalAmount' } } }
        ]);

        const totalParticipants = await SamuhikPujaBooking.aggregate([
            { $match: { isActive: true } },
            { $group: { _id: null, total: { $sum: '$personCount' } } }
        ]);

        res.json({
            status: 'success',
            data: {
                totalBookings,
                confirmedBookings,
                completedBookings,
                cancelledBookings,
                pendingBookings: totalBookings - confirmedBookings - completedBookings - cancelledBookings,
                totalRevenue: totalRevenue[0]?.total || 0,
                totalParticipants: totalParticipants[0]?.total || 0
            }
        });
    } catch (error) {
        console.error('Error getting booking stats:', error);
        res.status(500).json({
            status: 'error',
            message: 'Failed to get booking statistics',
            error: error.message
        });
    }
};

// Get all puja categories
const getAllPujaCategories = async (req, res) => {
    try {
        const categories = await SamuhikPujaCategory.find({ isActive: true }).sort({ createdAt: -1 });
        return res.status(200).json({
            status: 'success',
            message: 'Puja categories retrieved successfully',
            data: categories
        });
    } catch (error) {
        console.error('Error in getAllPujaCategories:', error);
        return res.status(500).json({
            status: 'error',
            message: 'Internal server error'
        });
    }
};

// Get puja category by ID
const getPujaCategoryById = async (req, res) => {
    try {
        const { id } = req.params;
        const category = await SamuhikPujaCategory.findById(id);

        if (!category) {
            return res.status(404).json({
                status: 'error',
                message: 'Puja category not found'
            });
        }

        return res.status(200).json({
            status: 'success',
            message: 'Puja category retrieved successfully',
            data: category
        });
    } catch (error) {
        console.error('Error in getPujaCategoryById:', error);
        return res.status(500).json({
            status: 'error',
            message: 'Internal server error'
        });
    }
};

// Create puja category
const createPujaCategory = async (req, res) => {
    try {
        const { name, nameHindi, description, image } = req.body;

        if (!name || !nameHindi) {
            return res.status(400).json({
                status: 'error',
                message: 'Category name is required'
            });
        }

        const uid = Math.floor(1000000 + Math.random() * 9000000);

        const newCategory = new SamuhikPujaCategory({
            uid: uid.toString(),
            name,
            nameHindi,
            description,
            image
        });

        await newCategory.save();

        return res.status(201).json({
            status: 'success',
            message: 'Puja category created successfully',
            data: newCategory
        });
    } catch (error) {
        console.error('Error in createPujaCategory:', error);
        return res.status(500).json({
            status: 'error',
            message: 'Internal server error'
        });
    }
};

// Update puja category
const updatePujaCategory = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, nameHindi, namehindi, description, image, isActive } = req.body;

        const category = await SamuhikPujaCategory.findById(id);
        if (!category) {
            return res.status(404).json({
                status: 'error',
                message: 'Puja category not found'
            });
        }

        const updatedCategory = await SamuhikPujaCategory.findByIdAndUpdate(
            id,
            {
                name: name || category.name,
                nameHindi: nameHindi || namehindi || category.nameHindi,
                description: description || category.description,
                image: image || category.image,
                isActive: isActive !== undefined ? isActive : category.isActive
            },
            { new: true }
        );

        return res.status(200).json({
            status: 'success',
            message: 'Puja category updated successfully',
            data: updatedCategory
        });
    } catch (error) {
        console.error('Error in updatePujaCategory:', error);
        return res.status(500).json({
            status: 'error',
            message: 'Internal server error'
        });
    }
};

// Delete puja category
const deletePujaCategory = async (req, res) => {
    try {
        const { id } = req.params;

        const category = await SamuhikPujaCategory.findById(id);
        if (!category) {
            return res.status(404).json({
                status: 'error',
                message: 'Puja category not found'
            });
        }

        await SamuhikPujaCategory.findByIdAndDelete(id);

        return res.status(200).json({
            status: 'success',
            message: 'Puja category deleted successfully'
        });
    } catch (error) {
        console.error('Error in deletePujaCategory:', error);
        return res.status(500).json({
            status: 'error',
            message: 'Internal server error'
        });
    }
};

module.exports = {
    getAllSamuhikPoojas,
    getSamuhikPoojaById,
    createSamuhikPooja,
    updateSamuhikPooja,
    deleteSamuhikPooja,
    toggleActiveStatus,
    addPersonPricing,
    updatePersonPricing,
    removePersonPricing,
    addOffering,
    updateOffering,
    removeOffering,
    getSamuhikPoojaStats,
    // Booking methods
    createSamuhikPujaBooking,
    getAllSamuhikPujaBookings,
    getSamuhikPujaBookingById,
    getSamuhikPujaBookingsByUser,
    updateSamuhikPujaBookingStatus,
    deleteSamuhikPujaBooking,
    getSamuhikPujaBookingStats,
    getAllPujaCategories,
    getPujaCategoryById,
    createPujaCategory,
    updatePujaCategory,
    deletePujaCategory,
};