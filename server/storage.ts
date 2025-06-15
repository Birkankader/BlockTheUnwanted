import { users, filterKeywords, filterStats, type User, type InsertUser, type FilterKeyword, type InsertFilterKeyword, type FilterStats, type InsertFilterStats } from "@shared/schema";

export interface IStorage {
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  getFilterKeywords(userId?: number): Promise<FilterKeyword[]>;
  addFilterKeyword(keyword: InsertFilterKeyword): Promise<FilterKeyword>;
  removeFilterKeyword(id: number): Promise<boolean>;
  
  getFilterStats(userId?: number): Promise<FilterStats | undefined>;
  updateFilterStats(userId: number, stats: Partial<InsertFilterStats>): Promise<FilterStats>;
}

export class MemStorage implements IStorage {
  private users: Map<number, User>;
  private filterKeywords: Map<number, FilterKeyword>;
  private filterStats: Map<number, FilterStats>;
  
  private currentUserId: number;
  private currentKeywordId: number;
  private currentStatsId: number;

  constructor() {
    this.users = new Map();
    this.filterKeywords = new Map();
    this.filterStats = new Map();
    
    this.currentUserId = 1;
    this.currentKeywordId = 1;
    this.currentStatsId = 1;

    // Initialize with some default data
    this.initializeDefaultData();
  }

  private initializeDefaultData() {
    // Default keywords
    const defaultKeywords = ['Enes Batur', 'specific_creator'];
    defaultKeywords.forEach(keyword => {
      const keywordObj: FilterKeyword = {
        id: this.currentKeywordId++,
        keyword,
        userId: null,
        createdAt: new Date(),
      };
      this.filterKeywords.set(keywordObj.id, keywordObj);
    });

    // Default stats
    const defaultStats: FilterStats = {
      id: this.currentStatsId++,
      userId: null,
      filteredToday: 23,
      processingTime: '2.3ms',
      cpuUsage: '< 1%',
      performanceScore: 'Excellent',
    };
    this.filterStats.set(defaultStats.id, defaultStats);
  }

  async getUser(id: number): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = this.currentUserId++;
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  async getFilterKeywords(userId?: number): Promise<FilterKeyword[]> {
    return Array.from(this.filterKeywords.values()).filter(
      keyword => userId ? keyword.userId === userId : keyword.userId === null
    );
  }

  async addFilterKeyword(insertKeyword: InsertFilterKeyword): Promise<FilterKeyword> {
    const id = this.currentKeywordId++;
    const keyword: FilterKeyword = { 
      ...insertKeyword, 
      id,
      createdAt: new Date(),
    };
    this.filterKeywords.set(id, keyword);
    return keyword;
  }

  async removeFilterKeyword(id: number): Promise<boolean> {
    return this.filterKeywords.delete(id);
  }

  async getFilterStats(userId?: number): Promise<FilterStats | undefined> {
    return Array.from(this.filterStats.values()).find(
      stats => userId ? stats.userId === userId : stats.userId === null
    );
  }

  async updateFilterStats(userId: number, statsUpdate: Partial<InsertFilterStats>): Promise<FilterStats> {
    let stats = Array.from(this.filterStats.values()).find(s => s.userId === userId);
    
    if (!stats) {
      const id = this.currentStatsId++;
      stats = {
        id,
        userId,
        filteredToday: 0,
        processingTime: '0ms',
        cpuUsage: '< 1%',
        performanceScore: 'Excellent',
        ...statsUpdate,
      };
    } else {
      stats = { ...stats, ...statsUpdate };
    }
    
    this.filterStats.set(stats.id, stats);
    return stats;
  }
}

export const storage = new MemStorage();
