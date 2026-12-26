import ServiceCard from './ServiceCard';
import { primaryImage } from '@/lib/images';
import type { Car, Hotel, Tour } from '@/types';

// Only the fields a card shows are passed on, keeping the page payload small.
const excerpt = (text: string) => (text.length > 180 ? `${text.slice(0, 180)}…` : text);

export function TourCard({ tour, query = '' }: { tour: Tour; query?: string }) {
    return (
        <ServiceCard
            href={`/tours/${tour.id}${query}`}
            itemKey={`tour:${tour.id}`}
            image={primaryImage(tour)}
            title={tour.title}
            location={tour.location}
            description={excerpt(tour.description)}
            price={tour.price}
            priceUnit="person"
            cta="View Tour"
            duration={tour.duration}
            available={tour.available}
        />
    );
}

export function HotelCard({ hotel }: { hotel: Hotel }) {
    return (
        <ServiceCard
            href={`/hotels/${hotel.id}`}
            itemKey={`hotel:${hotel.id}`}
            image={primaryImage(hotel)}
            title={hotel.name}
            location={hotel.location}
            description={excerpt(hotel.description)}
            price={hotel.pricePerNight}
            priceUnit="night"
            cta="View Hotel"
            rating={hotel.rating}
            available={hotel.available}
        />
    );
}

export function CarCard({ car }: { car: Car }) {
    return (
        <ServiceCard
            href={`/cars/${car.id}`}
            itemKey={`car:${car.id}`}
            image={primaryImage(car)}
            title={car.name}
            location="Gilgit-Baltistan, Pakistan"
            description={`${car.type} · ${car.transmission} · ${car.fuelType}`}
            price={car.pricePerDay}
            priceUnit="day"
            cta="View Car"
            seats={car.seats}
            available={car.available}
        />
    );
}
