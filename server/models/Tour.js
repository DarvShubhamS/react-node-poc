const { Schema, model } = require('mongoose');

const tourSchema = new Schema({
  name: { type: String, required: true, trim: true },
  price: { type: Number, required: true, min: 0 },
  days: { type: Number, required: true, min: 1 },
  summary: { type: String, default: '' },
  image: { type: String, default: '' },
  rating: { type: Number, default: 4.5, min: 0, max: 5 },
  owner: { type: Schema.Types.ObjectId, ref: 'User' }
}, { timestamps: true });

module.exports = model('Tour', tourSchema);
