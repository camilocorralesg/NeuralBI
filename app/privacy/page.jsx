import Link from 'next/link';
import Legal from '../../components/lab/encuentro/legal/Legal';
import s from '../../components/lab/encuentro/legal/Legal.module.css';

export const metadata = {
  title: 'Privacy Policy',
  description: 'Enterprise privacy and data governance standards at NeuralBI. Learn how we safeguard your enterprise telemetry, Power Platform environments, and data architectures.',
};

export default function PrivacyPolicyPage() {
  return (
    <Legal title="Privacy Policy" date="Effective Date: September 14, 2026 • Version 1.2">
      <section className={s.sum}>
        <h2>Zero-Trust Enterprise Data Commitment</h2>
        <p>NeuralBI operates under strict enterprise isolation. When architecting Business Intelligence, Power Platform, or AI systems, <strong>your proprietary operational data remains 100% within your corporate tenant boundaries</strong>. We never ingest, sell, monetize, or train shared public AI foundation models on your confidential corporate data.</p>
      </section>

      <section>
        <h2>1. Overview & Scope</h2>
        <p>This Privacy Policy describes how NeuralBI (&quot;we&quot;, &quot;us&quot;, or &quot;our&quot;), operating across <strong>Vancouver, Canada</strong> and <strong>Medellín, Colombia</strong>, collects, processes, and protects personal and technical information when you visit our website (neuralbi.com) or engage our consulting and architecture engineering services.</p>
      </section>

      <section>
        <h2>2. Information We Collect</h2>
        <p>We collect information in two limited contexts:</p>
        <ul>
          <li><strong>Direct Communications & Technical Audit Inquiries:</strong> When you submit our audit form or reach out, we collect your name, business email address, company details, and project notes.</li>
          <li><strong>Privacy-Preserving Telemetry:</strong> We collect aggregate, privacy-respecting metrics (page visits, browser engine, approximate country) via Vercel Analytics. We do not use cross-site tracking cookies, device fingerprinting, or advertising data brokers.</li>
        </ul>
      </section>

      <section>
        <h2>3. Client Tenant Boundary & Data Governance</h2>
        <p>In our consulting engagements involving Microsoft Fabric, Power BI, Power Apps, Power Automate, and Copilot Studio:</p>
        <ul>
          <li>All deployments are executed directly within the client&apos;s Microsoft 365, Azure, or Dataverse tenant under client-provisioned Role-Based Access Control (RBAC).</li>
          <li>NeuralBI consultants utilize dedicated client identity accounts or privileged access workstations as mandated by client IT compliance standards.</li>
          <li>No production data, semantic models, customer records, or API credentials are ever transferred to or stored on NeuralBI personal devices or unmanaged external infrastructure.</li>
        </ul>
      </section>

      <section>
        <h2>4. Analytics & Cookie Policy</h2>
        <p>Our website uses Vercel Web Analytics to measure site performance and user experience. Vercel Web Analytics does not store persistent tracking cookies in your browser, does not track you across other third-party websites, and completely strips personal identifiers from all telemetry packets.</p>
      </section>

      <section>
        <h2>5. International Compliance (PIPEDA, GDPR & Ley 1581)</h2>
        <p>We adhere to global data protection benchmarks:</p>
        <ul>
          <li><strong>Canada:</strong> Compliance with the Personal Information Protection and Electronic Documents Act (PIPEDA).</li>
          <li><strong>Colombia:</strong> Compliance with Ley Estatutaria 1581 de 2012 and Decreto 1377 de 2013 on personal data protection.</li>
          <li><strong>European Economic Area (EEA) / UK:</strong> Compliance with GDPR standards regarding transparency, purpose limitation, and data minimization.</li>
        </ul>
        <p>You have the right to request access to, correction of, or permanent deletion of any personal contact information we hold about you.</p>
      </section>

      <section>
        <h2>6. Contact & Data Protection Inquiries</h2>
        <p>If you have any questions regarding this Privacy Policy, enterprise data handling, or wish to exercise your data rights, please contact our Data Governance team:</p>
        <address>
          <div><strong>Email:</strong> <a href="mailto:automation@aineuralnet.onmicrosoft.com">automation@aineuralnet.onmicrosoft.com</a></div>
          <div><strong>Operational Hubs:</strong> Vancouver, BC, Canada • Medellín, Colombia</div>
          <div><strong>Entity:</strong> NeuralBI Architecture & Engineering</div>
        </address>
      </section>

      <section><p><Link href="/terms">Terms of Service</Link></p></section>
    </Legal>
  );
}
