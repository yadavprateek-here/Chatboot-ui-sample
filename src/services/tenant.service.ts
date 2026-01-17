
import { Injectable, signal, computed } from '@angular/core';
import { Tenant, Document, ChatMessage } from '../models/types';

@Injectable({ providedIn: 'root' })
export class TenantService {
  private tenants = signal<Tenant[]>([
    {
      id: 'tenant_1',
      name: 'CloudSync Solutions',
      apiKey: 'pk_live_cloudsync_991',
      primaryColor: '#3b82f6',
      logoUrl: 'https://picsum.photos/id/1/200/200',
      greeting: 'Welcome to CloudSync! How can I help with your hosting today?',
      systemInstruction: 'You are an expert for CloudSync Solutions. We provide cloud hosting, domains, and managed IT.',
      status: 'active'
    },
    {
      id: 'tenant_2',
      name: 'FinSafe Banking',
      apiKey: 'pk_live_finsafe_223',
      primaryColor: '#10b981',
      logoUrl: 'https://picsum.photos/id/2/200/200',
      greeting: 'Hello from FinSafe. Need help with your account or transfers?',
      systemInstruction: 'You are a professional banking assistant for FinSafe Banking. Be secure, polite, and accurate.',
      status: 'active'
    }
  ]);

  private documents = signal<Document[]>([
    {
      id: 'doc_1',
      tenantId: 'tenant_1',
      title: 'CloudSync Pricing Guide',
      content: 'CloudSync offers three tiers: Basic ($10/mo), Pro ($30/mo), and Enterprise (Custom). All plans include 99.9% uptime and 24/7 support. Our data centers are located in US-East, EU-West, and Asia-Pacific.',
      type: 'text',
      uploadedAt: new Date(),
      tokens: 120
    },
    {
      id: 'doc_2',
      tenantId: 'tenant_1',
      title: 'FAQ - Domains',
      content: 'Domain transfers take 5-7 business days. We support .com, .net, .org, and .io extensions. Renewals are billed annually.',
      type: 'faq',
      uploadedAt: new Date(),
      tokens: 85
    },
    {
      id: 'doc_3',
      tenantId: 'tenant_2',
      title: 'FinSafe Interest Rates',
      content: 'Savings accounts at FinSafe currently offer a 4.5% APY. Certificates of Deposit (CDs) range from 3 months (3.8%) to 5 years (5.2%). Loans are subject to credit approval.',
      type: 'text',
      uploadedAt: new Date(),
      tokens: 150
    }
  ]);

  currentTenantId = signal<string>('tenant_1');

  activeTenant = computed(() => 
    this.tenants().find(t => t.id === this.currentTenantId()) || this.tenants()[0]
  );

  allTenants = computed(() => this.tenants());

  tenantDocuments = computed(() => 
    this.documents().filter(d => d.tenantId === this.currentTenantId())
  );

  addDocument(doc: Omit<Document, 'id' | 'uploadedAt' | 'tokens'>) {
    const newDoc: Document = {
      ...doc,
      id: `doc_${Math.random().toString(36).substr(2, 9)}`,
      uploadedAt: new Date(),
      tokens: Math.floor(doc.content.length / 4)
    };
    this.documents.update(docs => [...docs, newDoc]);
  }

  deleteDocument(id: string) {
    this.documents.update(docs => docs.filter(d => d.id !== id));
  }

  createTenant(name: string) {
    const id = `tenant_${Math.random().toString(36).substr(2, 5)}`;
    const newTenant: Tenant = {
      id,
      name,
      apiKey: `pk_live_${id}_${Math.random().toString(36).substr(2, 4)}`,
      primaryColor: '#6366f1',
      logoUrl: `https://picsum.photos/id/${Math.floor(Math.random()*100)}/200/200`,
      greeting: `Welcome to ${name}! How can we help?`,
      systemInstruction: `You are a helpful assistant for ${name}.`,
      status: 'configuring'
    };
    this.tenants.update(t => [...t, newTenant]);
    this.currentTenantId.set(id);
  }
}
