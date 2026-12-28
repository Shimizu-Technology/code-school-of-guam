/** What each course is about, drawn as the thing itself. */
export function Receipt() {
  return (
    <div className="b-receipt" role="img" aria-label="A printed expense report: Food 61, Transport 48, Supplies 9, total 118 dollars, 2 dollars left">
      <div>
        <p>expense_report.py</p>
        <dl>
          <div><dt>Food</dt><dd>$61</dd></div>
          <div><dt>Transport</dt><dd>$48</dd></div>
          <div><dt>Supplies</dt><dd>$9</dd></div>
          <div className="b-total"><dt>Total</dt><dd>$118</dd></div>
          <div><dt>Left</dt><dd>$2</dd></div>
        </dl>
        <small>Sample purchases</small>
      </div>
    </div>
  )
}

export function CheckCard() {
  return (
    <div className="b-check" role="img" aria-label="A sample message about a party at 6. The AI’s rewrite sounds nicer but says 7.">
      <p className="b-msg">Party Saturday at <u>6</u>. Bring ice.</p>
      <p className="b-msg b-ai">You’re invited! Join us this Saturday at <mark>7</mark>. Please bring ice.</p>
      <p className="b-tick">Nicer. Wrong time.</p>
      <small>Sample message</small>
    </div>
  )
}

export function Quotes() {
  return (
    <div className="b-quotes" role="img" aria-label="A sample table of three vendor quotes with one missing delivery date flagged">
      <table>
        <thead><tr><th>Quote</th><th>Price</th><th>Delivery</th></tr></thead>
        <tbody>
          <tr><td>Vendor A</td><td>$1,240</td><td>2 weeks</td></tr>
          <tr><td>Vendor B</td><td>$1,115</td><td><mark>missing</mark></td></tr>
          <tr><td>Vendor C</td><td>$1,310</td><td>5 days</td></tr>
        </tbody>
      </table>
      <small>Sample quotes</small>
    </div>
  )
}
