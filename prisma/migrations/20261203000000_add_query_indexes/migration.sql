-- CreateIndex
CREATE INDEX "tours_createdAt_idx" ON "tours"("createdAt");

-- CreateIndex
CREATE INDEX "tours_featured_createdAt_idx" ON "tours"("featured", "createdAt");

-- CreateIndex
CREATE INDEX "cars_available_createdAt_idx" ON "cars"("available", "createdAt");

-- CreateIndex
CREATE INDEX "hotels_available_createdAt_idx" ON "hotels"("available", "createdAt");

-- CreateIndex
CREATE INDEX "bookings_createdAt_idx" ON "bookings"("createdAt");

-- CreateIndex
CREATE INDEX "bookings_status_createdAt_idx" ON "bookings"("status", "createdAt");

-- CreateIndex
CREATE INDEX "bookings_userId_idx" ON "bookings"("userId");

-- CreateIndex
CREATE INDEX "bookings_tourId_idx" ON "bookings"("tourId");

-- CreateIndex
CREATE INDEX "bookings_trekkingId_idx" ON "bookings"("trekkingId");

-- CreateIndex
CREATE INDEX "bookings_hotelId_idx" ON "bookings"("hotelId");

-- CreateIndex
CREATE INDEX "bookings_carId_idx" ON "bookings"("carId");

-- CreateIndex
CREATE INDEX "bookings_offerId_idx" ON "bookings"("offerId");

-- CreateIndex
CREATE INDEX "trekkings_createdAt_idx" ON "trekkings"("createdAt");

-- CreateIndex
CREATE INDEX "custom_trips_status_createdAt_idx" ON "custom_trips"("status", "createdAt");

-- CreateIndex
CREATE INDEX "custom_trips_userId_idx" ON "custom_trips"("userId");

-- CreateIndex
CREATE INDEX "custom_trips_hotelId_idx" ON "custom_trips"("hotelId");

-- CreateIndex
CREATE INDEX "custom_trips_carId_idx" ON "custom_trips"("carId");

