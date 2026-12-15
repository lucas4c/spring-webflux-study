import { Component, Prop, State, h } from '@stencil/core';
import type { ListingItem } from '../listing-card/listing-card';

@Component({
  tag: 'listing-detail',
  styleUrl: 'listing-detail.css',
  shadow: true,
})
export class ListingDetail {
  @Prop() listing: ListingItem | null = null;
  @Prop() loading: boolean = false;
  @Prop() errorMessage: string = '';

  @State() imageFailed: boolean = false;

  private formatPrice(value: number) {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value);
  }

  private formatDate(isoDate?: string) {
    if (!isoDate) return '';
    return new Intl.DateTimeFormat('pt-BR', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
    }).format(new Date(isoDate));
  }

  render() {
    if (this.loading) {
      return <div class="state-box">Carregando detalhes do anúncio...</div>;
    }

    if (this.errorMessage) {
      return <div class="state-box error">{this.errorMessage}</div>;
    }

    const item = this.listing;
    if (!item) {
      return <div class="state-box">Anúncio não encontrado.</div>;
    }

    const showImage = Boolean(item.photoUrl) && !this.imageFailed;

    return (
      <div class="detail-container">
        <div class="hero-media">
          {showImage ? (
            <img
              src={item.photoUrl!}
              alt={`${item.car.brand} ${item.car.model}`}
              onError={() => (this.imageFailed = true)}
            />
          ) : (
            <div class="placeholder">
              <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4">
                <path d="M5 17H3a1 1 0 0 1-1-1v-4l2.4-6A2 2 0 0 1 6.26 4.75h11.48a2 2 0 0 1 1.86 1.25L22 12v4a1 1 0 0 1-1 1h-2" />
                <circle cx="7.5" cy="17.5" r="2.5" />
                <circle cx="16.5" cy="17.5" r="2.5" />
                <path d="M10 17.5h4" />
              </svg>
              <span>Este anúncio não possui foto cadastrada</span>
            </div>
          )}
        </div>

        <div class="content-grid">
          <div class="main-info">
            <div class="header-block">
              <div class="brand-line">
                <span class="brand-tag">{item.car.brand}</span>
                {item.createdAt && (
                  <span class="published-at">Publicado em {this.formatDate(item.createdAt)}</span>
                )}
              </div>

              <h1>
                {item.car.brand} {item.car.model} <span class="version-text">{item.car.version}</span>
              </h1>
              <p class="ad-title">{item.title}</p>
            </div>

            <div class="specs-card">
              <h2>Ficha do Veículo</h2>
              <div class="specs-grid">
                <div class="spec-item">
                  <span class="spec-label">Marca</span>
                  <strong>{item.car.brand}</strong>
                </div>
                <div class="spec-item">
                  <span class="spec-label">Modelo</span>
                  <strong>{item.car.model}</strong>
                </div>
                <div class="spec-item">
                  <span class="spec-label">Versão</span>
                  <strong>{item.car.version}</strong>
                </div>
                <div class="spec-item">
                  <span class="spec-label">Ano</span>
                  <strong>{item.car.year}</strong>
                </div>
                <div class="spec-item">
                  <span class="spec-label">Cor</span>
                  <strong>{item.car.color}</strong>
                </div>
                <div class="spec-item">
                  <span class="spec-label">Câmbio</span>
                  <strong>{item.car.transmissionLabel || item.car.transmission}</strong>
                </div>
              </div>
            </div>
          </div>

          <aside class="sidebar">
            <div class="price-card">
              <span class="price-label">Valor à vista</span>
              <div class="price-value">{this.formatPrice(item.price)}</div>
            </div>

            <div class="seller-card">
              <span class="seller-heading">Informações do Vendedor</span>
              <div class="seller-name">
                {item.seller.firstName} {item.seller.lastName}
              </div>

              <div class="contact-list">
                <div class="contact-row">
                  <span class="contact-label">Telefone</span>
                  <a href={`tel:${item.seller.phone}`} class="contact-link">
                    {item.seller.phone}
                  </a>
                </div>
                <div class="contact-row">
                  <span class="contact-label">E-mail</span>
                  <a href={`mailto:${item.seller.email}`} class="contact-link">
                    {item.seller.email}
                  </a>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>
    );
  }
}