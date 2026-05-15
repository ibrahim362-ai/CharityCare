const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');
const { v4: uuidv4 } = require('uuid');
const fileUploadService = require('./fileUploadService');

// Generate donation receipt PDF
exports.generateReceipt = async (donation) => {
  try {
    const doc = new PDFDocument({ margin: 50 });
    const fileName = `receipt-${uuidv4()}.pdf`;
    const filePath = path.join(__dirname, '../../uploads', fileName);

    // Ensure uploads directory exists
    if (!fs.existsSync(path.join(__dirname, '../../uploads'))) {
      fs.mkdirSync(path.join(__dirname, '../../uploads'), { recursive: true });
    }

    const stream = fs.createWriteStream(filePath);
    doc.pipe(stream);

    // Header
    doc.fontSize(20).text('CharityCare', { align: 'center' });
    doc.fontSize(12).text('Donation Receipt', { align: 'center' });
    doc.moveDown();

    // Receipt details
    doc.fontSize(10).text(`Receipt Number: ${donation.id}`, 50, 150);
    doc.text(`Date: ${new Date(donation.created_at).toLocaleDateString()}`);
    doc.text(`Transaction ID: ${donation.transaction_id}`);
    doc.moveDown();

    // Donor information
    doc.fontSize(14).text('Donor Information', { underline: true });
    doc.fontSize(10).text(`Name: ${donation.name}`);
    doc.text(`Email: ${donation.email}`);
    doc.moveDown();

    // Donation details
    doc.fontSize(14).text('Donation Details', { underline: true });
    doc.fontSize(10).text(`Amount: ${donation.amount} ${donation.currency}`);
    doc.text(`Payment Method: ${donation.payment_method}`);
    if (donation.child_name) {
      doc.text(`Sponsored Child: ${donation.child_name}`);
    }
    if (donation.is_recurring) {
      doc.text(`Recurring: ${donation.recurring_frequency}`);
    }
    doc.moveDown();

    // Thank you message
    doc.fontSize(12).text('Thank you for your generous donation!', { align: 'center' });
    doc.fontSize(10).text('Your support makes a real difference in children\'s lives.', { align: 'center' });
    doc.moveDown();

    // Footer
    doc.fontSize(8).text('CharityCare - Making a Difference Together', 50, 700, { align: 'center' });
    doc.text('This is an official receipt for tax purposes.', { align: 'center' });

    doc.end();

    // Wait for PDF to be written
    await new Promise((resolve, reject) => {
      stream.on('finish', resolve);
      stream.on('error', reject);
    });

    // Upload to S3
    const fileBuffer = fs.readFileSync(filePath);
    const receiptUrl = await fileUploadService.uploadFile({
      buffer: fileBuffer,
      originalname: fileName,
      mimetype: 'application/pdf'
    });

    // Delete local file
    fs.unlinkSync(filePath);

    return receiptUrl;
  } catch (error) {
    console.error('Receipt generation error:', error);
    throw new Error('Receipt generation failed');
  }
};
