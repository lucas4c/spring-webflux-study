import { Component, Prop, State, Event as StencilEvent, EventEmitter, h } from '@stencil/core';
import type { TransmissionType } from '../listing-form/listing-form';

export interface ListingItem {
  id: number;
  title: string;
  price: number;
  photoUrl: string | null;
  car: {
    id: number;
    brand: string;
    model: string;
    version: string;
    year: number;
    color: string;
    transmission: TransmissionType;
    transmissionLabel: string;
  };
  seller: {
    id: number;
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
  };
  createdAt: string;
}

@Component({
  tag: 'listing-card',
  styleUrl: 'listing-card.css',
  shadow: true,
})
export class ListingCard {
  @Prop() listing!: ListingItem;
  @State() imageFailed: boolean = false;

  @StencilEvent({ bubbles: true, composed: true })
  listingSelect!: EventEmitter<ListingItem>;

  private formatPrice(value: number) {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value);
  }

  private handleSelect() {
    if (this.listing) {
      this.listingSelect.emit(this.listing);
    }
  }

  render() {
    const item = this.listing;
    if (!item) return null;

    const showImage = Boolean(item.photoUrl) && !this.imageFailed;

    return (
      <article
        class="card"
        role="button"
        tabIndex={0}
        onClick={() => this.handleSelect()}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            this.handleSelect();
          }
        }}
      >
        <div class="media">
          {showImage ? (
            <img
              src={item.photoUrl!}
              alt={`${item.car.brand} ${item.car.model}`}
              loading="lazy"
              onError={() => (this.imageFailed = true)}
            />
          ) : (
            <div class="placeholder">
              <svg width="42" height="42" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                <path d="M5 17H3a1 1 0 0 1-1-1v-4l2.4-6A2 2 0 0 1 6.26 4.75h11.48a2 2 0 0 1 1.86 1.25L22 12v4a1 1 0 0 1-1 1h-2" />
                <circle cx="7.5" cy="17.5" r="2.5" />
                <circle cx="16.5" cy="17.5" r="2.5" />
                <path d="M10 17.5h4" />
              </svg>
              <span>Sem foto</span>
            </div>
          )}
          <span class="badge">{item.car.transmissionLabel || item.car.transmission}</span>
        </div>

        <div class="body">
          <div class="title-row">
            <h3>{item.car.brand} {item.car.model}</h3>
            <span class="year">{item.car.year}</span>
          </div>

          <p class="subtitle">{item.title}</p>
          <div class="price">{this.formatPrice(item.price)}</div>

          <div class="specs">
            <span><strong>Versão:</strong> {item.car.version}</span>
            <span><strong>Cor:</strong> {item.car.color}</span>
          </div>

          <div class="seller">
            <span class="seller-label">Vendedor</span>
            <strong>{item.seller.firstName} {item.seller.lastName}</strong>
            <span>{item.seller.phone}</span>
          </div>
        </div>
      </article>
    );
  }
}