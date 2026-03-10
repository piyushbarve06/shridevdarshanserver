const mongoose = require('mongoose');

const personPricingSchema = new mongoose.Schema({
    person: { 
        type: Number, 
        required: true,
        min: 1
    },
    price: { 
        type: Number, 
        required: true,
        min: 0
    },
    name: {
        type: String,
        required: false, // Changed to false to handle existing records
        default: 'Basic Package' // Added default value
    },
    namehindi: {
        type: String,
        default: 'बेसिक पैकेज' // Added default Hindi value
    },
    description: { 
        type: String, 
        required: true 
    },
    descriptionhindi: { 
        type: String, 
        default: '' 
    },
    image: {
        type: String,
        default: ''
    }
});

const offeringSchema = new mongoose.Schema({
    image: { 
        type: String, 
        required: false,
        default: '/uploads/samuhik-pooja/default-offering.jpg'
    },
    name: { 
        type: String, 
        required: true 
    },
    namehindi: { 
        type: String, 
        default: '' 
    },
    price: { 
        type: Number, 
        required: true,
        min: 0
    },
    description: { 
        type: String, 
        required: true 
    },
    descriptionhindi: { 
        type: String, 
        default: '' 
    }
});

const samuhikPoojaSchema = new mongoose.Schema({
    uid: {
        type: String,
        unique: true,
        default: () => 'SP' + Date.now() + Math.floor(Math.random() * 1000)
    },
    // Media files (images and videos combined in single upload)
    mediaFiles: [{
        type: String,
        required: true
    }],
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'SamhikPujaCategory',
      required: false,
    },
    // Bilingual basic information
    smallHeading: {
        type: String,
        required: true
    },
    smallHeadingHindi: {
        type: String,
        default: ''
    },
    
    title: {
        type: String,
        required: true
    },
    titleHindi: {
        type: String,
        default: ''
    },
    
    shortDescription: {
        type: String,
        required: true
    },
    shortDescriptionHindi: {
        type: String,
        default: ''
    },
    
    fullDescription: {
        type: String,
        required: true
    },
    fullDescriptionHindi: {
        type: String,
        default: ''
    },
    
    // Location
    location: {
        type: String,
        default: ''
    },
    locationHindi: {
        type: String,
        default: ''
    },
    
    // Tihi
    tihi: {
        type: String,
        default: ''
    },
    tihiHindi: {
        type: String,
        default: ''
    },
    
    // Date and time
    eventDate: {
        type: Date,
        required: true
    },
    eventTime: {
        type: String,
        required: true
    },
    
    // Single video upload
    videoFile: {
        type: String,
        default: ''
    },
    
    // Total members
    totalMembers: {
        type: Number,
        required: true,
        min: 1,
        default: 1
    },

    seatsLeft: {
        type: Number,
        required: true,
        min: 1,
        default: 1
    },
    
    // Person pricing array (CRUD operations)
    personPricing: [personPricingSchema],
    
    // Discount
    discountType: {
        type: String,
        enum: ['percent', 'fixed'],
        default: 'percent'
    },
    discountValue: {
        type: Number,
        min: 0,
        default: 0
    },
    
    // Offerings array (CRUD operations)
    offerings: [offeringSchema],
    
    // Status and metadata
    isActive: {
        type: Boolean,
        default: true
    },
    
    // Engagement metrics
    viewCount: {
        type: Number,
        default: 0
    },
    
    participantCount: {
        type: Number,
        default: 0
    },
    
    rating: {
        type: Number,
        default: 0,
        min: 0,
        max: 5
    }
}, {
    timestamps: true
});

// Indexes for better query performance
samuhikPoojaSchema.index({ uid: 1 });
samuhikPoojaSchema.index({ eventDate: 1 });
samuhikPoojaSchema.index({ isActive: 1 });
samuhikPoojaSchema.index({ createdAt: -1 });

// Virtual for calculated final price
samuhikPoojaSchema.virtual('finalPrice').get(function() {
    if (!this.personPricing || this.personPricing.length === 0) return 0;
    
    const basePrice = this.personPricing[0].price;
    if (this.discountType === 'percent') {
        return basePrice - (basePrice * this.discountValue / 100);
    } else {
        return Math.max(0, basePrice - this.discountValue);
    }
});

// Method to add person pricing
samuhikPoojaSchema.methods.addPersonPricing = function(pricingData) {
    this.personPricing.push(pricingData);
    return this.save();
};

// Method to update person pricing
samuhikPoojaSchema.methods.updatePersonPricing = function(pricingId, updateData) {
    const pricing = this.personPricing.id(pricingId);
    if (pricing) {
        Object.assign(pricing, updateData);
        return this.save();
    }
    throw new Error('Pricing not found');
};

// Method to remove person pricing
samuhikPoojaSchema.methods.removePersonPricing = function(pricingId) {
    this.personPricing.pull({ _id: pricingId });
    return this.save();
};

// Method to add offering
samuhikPoojaSchema.methods.addOffering = function(offeringData) {
    this.offerings.push(offeringData);
    return this.save();
};

// Method to update offering
samuhikPoojaSchema.methods.updateOffering = function(offeringId, updateData) {
    const offering = this.offerings.id(offeringId);
    if (offering) {
        Object.assign(offering, updateData);
        return this.save();
    }
    throw new Error('Offering not found');
};

// Method to remove offering
samuhikPoojaSchema.methods.removeOffering = function(offeringId) {
    this.offerings.pull({ _id: offeringId });
    return this.save();
};

// Pre-save middleware to ensure at least one person pricing exists and handle migration
samuhikPoojaSchema.pre('save', function(next) {
    // Handle new documents
    if (this.isNew && (!this.personPricing || this.personPricing.length === 0)) {
        this.personPricing.push({
            person: 1,
            price: 0,
            name: 'Basic Package',
            namehindi: 'बेसिक पैकेज',
            description: 'Basic participation',
            descriptionhindi: 'बेसिक भागीदारी'
        });
    }
    
    // Handle existing documents - add name fields if missing
    if (this.personPricing && this.personPricing.length > 0) {
        this.personPricing.forEach(pricing => {
            if (!pricing.name) {
                pricing.name = 'Basic Package';
            }
            if (!pricing.namehindi) {
                pricing.namehindi = 'बेसिक पैकेज';
            }
        });
    }
    
    // Handle offerings - add default image if missing
    if (this.offerings && this.offerings.length > 0) {
        this.offerings.forEach(offering => {
            if (!offering.image) {
                offering.image = '/uploads/samuhik-pooja/default-offering.jpg';
            }
        });
    }
    
    next();
});

module.exports = mongoose.model('SamuhikPooja', samuhikPoojaSchema);