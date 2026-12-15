import { Component, Prop, State, Event as StencilEvent, EventEmitter, h } from '@stencil/core';

export type TransmissionType = 'CVT' | 'INVERSOR_DE_TORQUE' | 'MANUAL' | 'DCT';

export interface CreateListingPayload {
  title: string;
  price: number;
  car: {
    brand: string;
    model: string;
    version: string;
    year: number;
    color: string;
    transmission: TransmissionType;
  };
  photoFile: File | null;
}

@Component({
  tag: 'listing-form',
  styleUrl: 'listing-form.css',
  shadow: true,
})
export class ListingForm {
  @Prop() loading: boolean = false;
  @Prop() errorMessage: string = '';

  @State() title: string = '';
  @State() price: string = '';
  @State() brand: string = '';
  @State() model: string = '';
  @State() version: string = '';
  @State() year: string = new Date().getFullYear().toString();
  @State() color: string = '';
  @State() transmission: TransmissionType = 'MANUAL';
  @State() photoFile: File | null = null;
  @State() photoPreview: string = '';

  @StencilEvent() listingSubmit!: EventEmitter<CreateListingPayload>;

  private handleFileChange(event: Event) {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0] || null;

    if (this.photoPreview) {
      URL.revokeObjectURL(this.photoPreview);
    }

    this.photoFile = file;
    this.photoPreview = file ? URL.createObjectURL(file) : '';
  }

  private removePhoto() {
    if (this.photoPreview) {
      URL.revokeObjectURL(this.photoPreview);
    }
    this.photoFile = null;
    this.photoPreview = '';
  }

  private handleSubmit(event: Event) {
    event.preventDefault();

    this.listingSubmit.emit({
      title: this.title.trim(),
      price: Number(this.price),
      car: {
        brand: this.brand.trim(),
        model: this.model.trim(),
        version: this.version.trim(),
        year: Number(this.year),
        color: this.color.trim(),
        transmission: this.transmission,
      },
      photoFile: this.photoFile,
    });
  }

  render() {
    return (
      <div class="card">
        <h2>Novo Anúncio</h2>
        <p class="subtitle">Cadastre os dados do veículo e adicione uma foto de capa</p>

        {this.errorMessage && <div class="alert error">{this.errorMessage}</div>}

        <form onSubmit={(e) => this.handleSubmit(e)}>
          <div class="photo-section">
            <label>Foto do Veículo</label>
            {this.photoPreview ? (
              <div class="preview-wrapper">
                <img src={this.photoPreview} alt="Pré-visualização do veículo" class="preview-img" />
                <button type="button" class="remove-photo" onClick={() => this.removePhoto()}>
                  Remover foto
                </button>
              </div>
            ) : (
              <label htmlFor="photo" class="upload-box">
                <span class="upload-title">Clique para selecionar uma foto</span>
                <span class="upload-hint">PNG, JPG ou WEBP (máx. 10MB)</span>
                <input
                  id="photo"
                  type="file"
                  accept="image/*"
                  onChange={(e) => this.handleFileChange(e)}
                />
              </label>
            )}
          </div>

          <div class="grid-2">
            <div class="field">
              <label htmlFor="title">Título do Anúncio</label>
              <input
                id="title"
                type="text"
                required
                placeholder="Ex: Corolla Altis Hybrid Único Dono"
                value={this.title}
                onInput={(e) => (this.title = (e.target as HTMLInputElement).value)}
              />
            </div>

            <div class="field">
              <label htmlFor="price">Preço (R$)</label>
              <input
                id="price"
                type="number"
                step="0.01"
                min="1"
                required
                placeholder="Ex: 138900.00"
                value={this.price}
                onInput={(e) => (this.price = (e.target as HTMLInputElement).value)}
              />
            </div>
          </div>

          <div class="grid-3">
            <div class="field">
              <label htmlFor="brand">Marca</label>
              <input
                id="brand"
                type="text"
                required
                placeholder="Ex: Toyota"
                value={this.brand}
                onInput={(e) => (this.brand = (e.target as HTMLInputElement).value)}
              />
            </div>

            <div class="field">
              <label htmlFor="model">Modelo</label>
              <input
                id="model"
                type="text"
                required
                placeholder="Ex: Corolla"
                value={this.model}
                onInput={(e) => (this.model = (e.target as HTMLInputElement).value)}
              />
            </div>

            <div class="field">
              <label htmlFor="version">Versão</label>
              <input
                id="version"
                type="text"
                required
                placeholder="Ex: 1.8 Altis Premium"
                value={this.version}
                onInput={(e) => (this.version = (e.target as HTMLInputElement).value)}
              />
            </div>
          </div>

          <div class="grid-3">
            <div class="field">
              <label htmlFor="year">Ano</label>
              <input
                id="year"
                type="number"
                min="1900"
                max="2030"
                required
                value={this.year}
                onInput={(e) => (this.year = (e.target as HTMLInputElement).value)}
              />
            </div>

            <div class="field">
              <label htmlFor="color">Cor</label>
              <input
                id="color"
                type="text"
                required
                placeholder="Ex: Branco Pérola"
                value={this.color}
                onInput={(e) => (this.color = (e.target as HTMLInputElement).value)}
              />
            </div>

            <div class="field">
              <label htmlFor="transmission">Câmbio</label>
              <select
                id="transmission"
                required
                onChange={(e) => (this.transmission = (e.target as HTMLSelectElement).value as TransmissionType)}
              >
                <option value="MANUAL" selected={this.transmission === 'MANUAL'}>Manual</option>
                <option value="CVT" selected={this.transmission === 'CVT'}>CVT</option>
                <option value="INVERSOR_DE_TORQUE" selected={this.transmission === 'INVERSOR_DE_TORQUE'}>Inversor de Torque</option>
                <option value="DCT" selected={this.transmission === 'DCT'}>DCT</option>
              </select>
            </div>
          </div>

          <button type="submit" class="submit-btn" disabled={this.loading}>
            {this.loading ? 'Publicando anúncio...' : 'Publicar Anúncio'}
          </button>
        </form>
      </div>
    );
  }
}