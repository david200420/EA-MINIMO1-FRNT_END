export interface ILocation {
  type: string;
  coordinates: [number, number];
}

export interface IBusiness {
  _id?: string;
  name: string;
  address?: string;
  phone?: string;
  email?: string;
  location?: ILocation;
  events?: string[]; // IDs of events
  managers?: string[]; // IDs of managers
  active: boolean;
  avatar?: string;
}

export interface BusinessResponse {
  businesses: IBusiness[];
  pagination: {
    skip: number;
    limit: number;
    total: number;
    hasMore: boolean;
  };
}
