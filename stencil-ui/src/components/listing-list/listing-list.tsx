import { Component, Prop, h } from '@stencil/core';
import type { ListingItem } from '../listing-card/listing-card';

@Component({
  tag: 'listing-list',
  styleUrl: 'listing-list.css',
  shadow: true,
})
export class ListingList {
  @Prop() listings: ListingItem[] = [];
  @Prop() loading: boolean = false;

  render() {
    if (this.loading) {
      return <div class="empty">Carregando anúncios...</div>;
    }

    if (!this.listings || this.listings.length === 0) {
      return (
        <div class="empty">
          <p>Nenhum anúncio cadastrado ainda.</p>
          <span>Clique em "Novo Anúncio" para publicar o primeiro veículo.</span>
        </div>
      );
    }

    return (
      <div class="grid">
        {this.listings.map((item) => (
          <listing-card key={item.id} listing={item} />
        ))}
      </div>
    );
  }
}