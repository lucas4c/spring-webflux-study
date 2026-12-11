import { Component, Prop, State, Event as StencilEvent, EventEmitter, h } from '@stencil/core';

export interface UserRegisterPayload {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  phone: string;
}

@Component({
  tag: 'user-register-form',
  styleUrl: 'user-register-form.css',
  shadow: true,
})
export class UserRegisterForm {
  @Prop() loading: boolean = false;
  @Prop() errorMessage: string = '';
  @Prop() successMessage: string = '';

  @State() firstName: string = '';
  @State() lastName: string = '';
  @State() email: string = '';
  @State() password: string = '';
  @State() phone: string = '';

  // Evitamos o nome 'submit' para não colidir com o evento nativo do <form>
  @StencilEvent() registerSubmit!: EventEmitter<UserRegisterPayload>;

  private handlePhoneInput(event: Event) {
    const input = event.target as HTMLInputElement;
    let digits = input.value.replace(/\D/g, '').slice(0, 11);

    if (digits.length > 6) {
      digits = `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
    } else if (digits.length > 2) {
      digits = `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
    } else if (digits.length > 0) {
      digits = `(${digits}`;
    }

    this.phone = digits;
    input.value = digits;
  }

  private handleSubmit(event: Event) {
    event.preventDefault();
    this.registerSubmit.emit({
      firstName: this.firstName.trim(),
      lastName: this.lastName.trim(),
      email: this.email.trim(),
      password: this.password,
      phone: this.phone.trim(),
    });
  }

  render() {
    return (
      <div class="card">
        <h2>Criar Conta</h2>
        <p class="subtitle">Preencha seus dados para acessar a plataforma</p>

        {this.errorMessage && <div class="alert error">{this.errorMessage}</div>}
        {this.successMessage && <div class="alert success">{this.successMessage}</div>}

        <form onSubmit={(e) => this.handleSubmit(e)}>
          <div class="row">
            <div class="field">
              <label htmlFor="firstName">Nome</label>
              <input
                id="firstName"
                type="text"
                required
                placeholder="Ex: Lucas"
                value={this.firstName}
                onInput={(e) => (this.firstName = (e.target as HTMLInputElement).value)}
              />
            </div>

            <div class="field">
              <label htmlFor="lastName">Sobrenome</label>
              <input
                id="lastName"
                type="text"
                required
                placeholder="Ex: Silva"
                value={this.lastName}
                onInput={(e) => (this.lastName = (e.target as HTMLInputElement).value)}
              />
            </div>
        </div>

          <div class="field">
            <label htmlFor="email">E-mail</label>
            <input
              id="email"
              type="email"
              required
              placeholder="voce@empresa.com"
              value={this.email}
              onInput={(e) => (this.email = (e.target as HTMLInputElement).value)}
            />
          </div>

          <div class="field">
            <label htmlFor="phone">Telefone</label>
            <input
              id="phone"
              type="tel"
              required
              placeholder="(51) 99999-9999"
              value={this.phone}
              onInput={(e) => this.handlePhoneInput(e)}
            />
          </div>

          <div class="field">
            <label htmlFor="password">Senha</label>
            <input
              id="password"
              type="password"
              required
              minLength={6}
              placeholder="Mínimo 6 caracteres"
              value={this.password}
              onInput={(e) => (this.password = (e.target as HTMLInputElement).value)}
            />
          </div>

          <button type="submit" disabled={this.loading}>
            {this.loading ? 'Cadastrando...' : 'Cadastrar'}
          </button>
        </form>
      </div>
    );
  }
}