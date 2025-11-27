export interface Link {
  id: string;
  title: string;
  subtitle: string | null;
  destinationUrl: string;
  ogImageUrl: string;
  createdAt: string;
  template: string;
  productImageUrl: string | null;
}