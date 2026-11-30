export interface IListingAttributes extends ICreateListingDataPayload {
  id: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface ICreateListingDataPayload {
  title: string;
  description?: string;
  country: string;
  city: string;
  address1?: string;
  address2?: string;
  zip?: string;
  price: number;
  currency: string;
  ownerId: string;
  offerId: string;
}
