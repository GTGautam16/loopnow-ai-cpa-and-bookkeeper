import Decimal from "decimal.js";

export class Money {
  readonly amount: Decimal;
  readonly currency: string;

  constructor(
    amount: Decimal.Value,
    currency = "CAD",
  ) {
    this.amount = new Decimal(amount);
    this.currency = currency;
  }

  add(other: Money): Money {
    this.assertSameCurrency(other);

    return new Money(
      this.amount.plus(other.amount),
      this.currency,
    );
  }

  subtract(other: Money): Money {
    this.assertSameCurrency(other);

    return new Money(
      this.amount.minus(other.amount),
      this.currency,
    );
  }

  multiply(value: Decimal.Value): Money {
    return new Money(
      this.amount.times(value),
      this.currency,
    );
  }

  isZero(): boolean {
    return this.amount.isZero();
  }

  isPositive(): boolean {
    return this.amount.isPositive();
  }

  toNumber(): number {
    return this.amount.toNumber();
  }

  toString(): string {
    return this.amount.toFixed(2);
  }

  private assertSameCurrency(other: Money): void {
    if (this.currency !== other.currency) {
      throw new Error(
        `Currency mismatch: ${this.currency} vs ${other.currency}`,
      );
    }
  }
}