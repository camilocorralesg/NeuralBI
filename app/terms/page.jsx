import Link from 'next/link';
import Legal from '../../components/lab/encuentro/legal/Legal';

export const metadata = {
  title: 'Terms of Service',
  description: 'Terms of service governing architecture engineering, consulting, and digital services delivered by NeuralBI.',
};

export default function TermsOfServicePage() {
  return (
    <Legal title="Terms of Service" date="Effective Date: September 14, 2026 • Version 1.2">
      <section>
        <h2>1. Acceptance of Terms</h2>
        <p>By accessing the NeuralBI website, submitting technical audit requests, or entering into a Statement of Work (SOW) with NeuralBI (&quot;we&quot;, &quot;our&quot;, or &quot;us&quot;), you (&quot;Client&quot; or &quot;User&quot;) agree to be bound by these Terms of Service. If you do not agree to these terms, you should not access our digital properties or engage our advisory services.</p>
      </section>

      <section>
        <h2>2. Scope of Architecture & Advisory Services</h2>
        <p>NeuralBI delivers high-performance enterprise Business Intelligence, low/pro-code application engineering, and autonomous AI system design, specifically centering around Microsoft Fabric, Power BI, Power Apps, Power Automate, and Copilot Studio.</p>
        <p>Deliverables, milestones, service levels, and compensation structures are established in mutually executed Statements of Work. Statements of Work incorporate these Terms by reference.</p>
      </section>

      <section>
        <h2>3. Intellectual Property Rights</h2>
        <ul>
          <li><strong>Client Work Product:</strong> Upon full settlement of invoices, the Client owns all proprietary customizations, semantic models, Dataverse schemas, and custom PCF controls engineered specifically for the Client under an active engagement.</li>
          <li><strong>NeuralBI Background IP:</strong> NeuralBI retains exclusive ownership of all general methodologies, pre-existing algorithmic templates, design libraries, and architectural frameworks developed prior to or independently of the engagement.</li>
          <li><strong>Client Confidential Data:</strong> All operational data, customer telemetry, databases, and internal communications of the Client remain the sole and exclusive property of the Client.</li>
        </ul>
      </section>

      <section>
        <h2>4. Client Environment Access & Security</h2>
        <p>Clients are responsible for provisioning necessary least-privilege credentials within their Microsoft 365, Azure, or Power Platform tenants. Clients maintain full administrative authority to audit, monitor, and revoke access at any time. Clients are responsible for maintaining valid licensing for third-party platforms (e.g., Microsoft Power BI Pro/Premium, Fabric Capacity, Azure OpenAI).</p>
      </section>

      <section>
        <h2>5. Confidentiality & Non-Disclosure</h2>
        <p>Both parties agree to treat all business, technical, financial, and architectural information as strictly confidential. Neither party will disclose confidential information to any third party without prior written consent, except where required by law.</p>
      </section>

      <section>
        <h2>6. Warranties & Limitation of Liability</h2>
        <p>NeuralBI warrants that all architectural services will be rendered with professional diligence adhering to recognized industry best practices. Except as expressly provided, our digital properties and informational content are provided &quot;as is&quot;. To the maximum extent permitted by law, neither party shall be liable for indirect, incidental, or consequential damages.</p>
      </section>

      <section>
        <h2>7. Governing Law & Jurisdiction</h2>
        <p>These Terms shall be governed by and construed in accordance with the applicable laws of the jurisdiction specified in the applicable Statement of Work, primarily operating across <strong>Vancouver, British Columbia, Canada</strong> and <strong>Medellín, Antioquia, Colombia</strong>.</p>
      </section>

      <section>
        <h2>8. Contact & Legal Notices</h2>
        <p>Legal inquiries and contractual communications may be directed to:</p>
        <address>
          <div><strong>Email:</strong> <a href="mailto:automation@aineuralnet.onmicrosoft.com">automation@aineuralnet.onmicrosoft.com</a></div>
          <div><strong>Operational Hubs:</strong> Vancouver, BC, Canada • Medellín, Colombia</div>
        </address>
      </section>

      <section><p><Link href="/privacy">Privacy Policy</Link></p></section>
    </Legal>
  );
}
