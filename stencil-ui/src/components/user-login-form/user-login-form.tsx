import { Component, Prop, State, Event as StencilEvent, EventEmitter, h } from '@stencil/core';

export interface UserLoginPayload {
  email: string;
  password: string;
}

@Component({
  tag: 'user-login-form',
  styleUrl: 'user-login-form.css',
  shadow: true,
})
export class UserLoginForm {
  @Prop() loading: boolean = false;
  @Prop() errorMessage: string = '';

  @State() email: string = '';
  @State() password: string = '';

  @StencilEvent() loginSubmit!: EventEmitter<UserLoginPayload>;

  private handleSubmit(event: Event) {
    event.preventDefault();
    this.loginSubmit.emit({
      email: this.email.trim(),
      password: this.password,
    });
  }

  render() {
    return (
      <div class="card">
        <h2>Entrar</h2>
        <p class="subtitle">Acesse a plataforma com seu e-mail e senha</p>

        {this.errorMessage && <div class="alert error">{this.errorMessage}</div>}

        <form onSubmit={(e) => this.handleSubmit(e)}>
          <div class="field">
            <label htmlFor="email">E-mail</label>
            <input
              id="email"
              type="email"
              required
              placeholder="admin@admin.com"
              value={this.email}
              onInput={(e) => (this.email = (e.target as HTMLInputElement).value)}
            />
          </div>

          <div class="field">
            <label htmlFor="password">Senha</label>
            <input
              id="password"
              type="password"
              required
              placeholder="Sua senha"
              value={this.password}
              onInput={(e) => (this.password = (e.target as HTMLInputElement).value)}
            />
          </div>

          <button type="submit" disabled={this.loading}>
            {this.loading ? 'Entrando...' : 'Entrar'}
          </button>
        </form>
      </div>
    );
  }
}