    // DOM Elements
    const authPage = document.getElementById('authPage');
    const appContainer = document.getElementById('appContainer');
    const signupBox = document.getElementById('signupBox');
    const loginForm = document.getElementById('loginForm');
    const signupForm = document.getElementById('signupForm');
    const showSignup = document.getElementById('showSignup');
    const showLogin = document.getElementById('showLogin');
    const notification = document.getElementById('notification');
    
    // User data
    let currentUser = null;
    let users = [];
    let transactions = [];
    let pendingDeposits = [];
    let pendingWithdrawals = [];
    
    // Platform settings
    let platformSettings = {
      name: "Brokers Investment Platform",
      domain: "brokers.co.za",
      currency: "R",
      owner: {
        name: "",
        email: "",
        phone: ""
      },
      referral: {
        direct: 25,
        indirect: 5
      },
      withdrawal: {
        fee: 12,
        min: 250
      }
    };
    
    // Generate unique referral link for the platform
    const platformReferralLink = "https://brokers.co.za?ref=PLATFORM_OWNER";
    
    // Initialize with an admin user (you)
    const adminUser = {
      id: "admin_001",
      name: "Platform Owner",
      email: "owner@brokers.co.za",
      phone: "+27 123 456 7890",
      password: "Admin@1234", // In a real app, this would be hashed
      balance: 0,
      investment: 0,
      referralCode: "OWNER_REF",
      isAdmin: true,
      isOwner: true,
      referrals: [],
      transactions: []
    };
    
    users.push(adminUser);
    
    // Password visibility toggle
    const setupPasswordToggle = (passwordField, toggleButton) => {
      toggleButton.addEventListener('click', () => {
        const type = passwordField.getAttribute('type') === 'password' ? 'text' : 'password';
        passwordField.setAttribute('type', type);
        toggleButton.innerHTML = type === 'password' ? '<i class="fas fa-eye"></i>' : '<i class="fas fa-eye-slash"></i>';
      });
    };
    
    // Initialize password toggles
    setupPasswordToggle(document.getElementById('loginPassword'), document.getElementById('toggleLoginPassword'));
    setupPasswordToggle(document.getElementById('signupPassword'), document.getElementById('toggleSignupPassword'));
    setupPasswordToggle(document.getElementById('signupConfirmPassword'), document.getElementById('toggleConfirmPassword'));
    
    // Validate email format
    function validateEmail(email) {
      const re = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
      return re.test(String(email).toLowerCase());
    }
    
    // Validate phone number format (basic international format)
    function validatePhone(phone) {
      const re = /^\+?[0-9\s-]{10,}$/;
      return re.test(phone);
    }
    
    // Validate password strength
    function validatePassword(password) {
      // Minimum 8 and maximum 16 characters, at least one uppercase letter, 
      // one lowercase letter, one number and one special character
      const re = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,16}$/;
      return re.test(password);
    }
    
    // Password strength meter
    const passwordStrength = document.getElementById('passwordStrength');
    const signupPassword = document.getElementById('signupPassword');
    
    signupPassword.addEventListener('input', () => {
      const password = signupPassword.value;
      let strength = 0;
      
      // Length check
      if (password.length >= 8) strength += 25;
      if (password.length >= 12) strength += 15;
      
      // Character diversity
      if (/[A-Z]/.test(password)) strength += 20;
      if (/[a-z]/.test(password)) strength += 20;
      if (/\d/.test(password)) strength += 20;
      if (/[^A-Za-z0-9]/.test(password)) strength += 20;
      
      // Update strength meter
      passwordStrength.style.width = `${strength}%`;
      
      // Update color based on strength
      if (strength < 50) {
        passwordStrength.className = 'password-strength-meter strength-weak';
      } else if (strength < 80) {
        passwordStrength.className = 'password-strength-meter strength-medium';
      } else {
        passwordStrength.className = 'password-strength-meter strength-strong';
      }
    });
    
    // Toggle between login and signup
    showSignup.addEventListener('click', (e) => {
      e.preventDefault();
      signupBox.style.display = 'block';
      document.querySelector('.auth-box:first-child').style.display = 'none';
    });
    
    showLogin.addEventListener('click', (e) => {
      e.preventDefault();
      signupBox.style.display = 'none';
      document.querySelector('.auth-box:first-child').style.display = 'block';
    });
    
    // Show notification
    function showNotification(message, isError = false) {
      notification.textContent = message;
      notification.classList.remove('error');
      
      if (isError) {
        notification.classList.add('error');
      }
      
      notification.classList.add('show');
      
      setTimeout(() => {
        notification.classList.remove('show');
      }, 3000);
    }
    
    // Generate a unique referral code
    function generateReferralCode() {
      const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
      let result = '';
      for (let i = 0; i < 8; i++) {
        result += chars.charAt(Math.floor(Math.random() * chars.length));
      }
      return result;
    }
    
    // Generate a unique referral link
    function generateReferralLink(code) {
      return `${window.location.href.split('?')[0]}?ref=${code}`;
    }
    
    // Check if email already exists
    function emailExists(email) {
      return users.some(user => user.email === email);
    }
    
    // Check if phone already exists
    function phoneExists(phone) {
      return users.some(user => user.phone === phone);
    }
    
    // Form validation and submission
    loginForm.addEventListener('submit', (e) => {
      e.preventDefault();
      
      const email = document.getElementById('loginEmail').value;
      const password = document.getElementById('loginPassword').value;
      
      // Simple validation
      if (!email || !password) {
        showNotification('Please fill in all fields', true);
        return;
      }
      
      // Find user
      const user = users.find(u => u.email === email && u.password === password);
      
      if (!user) {
        showNotification('Invalid email or password', true);
        return;
      }
      
      // Simulate login process
      showNotification('Logging in...');
      
      setTimeout(() => {
        currentUser = user;
        
        // Hide auth page, show app container
        authPage.style.display = 'none';
        appContainer.style.display = 'block';
        
        // Update user email in dashboard
        document.getElementById('userEmail').textContent = user.email;
        
        // Show/hide admin/owner sections based on user role
        if (user.isOwner) {
          document.getElementById('ownerNavItem').style.display = 'block';
          document.getElementById('adminNavItem').style.display = 'block';
        } else if (user.isAdmin) {
          document.getElementById('adminNavItem').style.display = 'block';
        }
        
        // Initialize platform functionality
        initPlatform();
        
        showNotification('Login successful! Welcome back.');
      }, 1500);
    });
    
    signupForm.addEventListener('submit', (e) => {
      e.preventDefault();
      
      const name = document.getElementById('signupName').value;
      const email = document.getElementById('signupEmail').value;
      const phone = document.getElementById('signupPhone').value;
      const password = document.getElementById('signupPassword').value;
      const confirmPassword = document.getElementById('signupConfirmPassword').value;
      const termsAgreed = document.getElementById('termsAgreement').checked;
      
      // Reset error messages
      document.querySelectorAll('.email-error, .phone-error, .password-error, .confirm-error').forEach(el => {
        el.style.display = 'none';
      });
      
      // Validation
      let isValid = true;
      
      if (!name) {
        showNotification('Please enter your full name', true);
        isValid = false;
      }
      
      if (!validateEmail(email)) {
        document.querySelector('.email-error').style.display = 'block';
        isValid = false;
      }
      
      if (emailExists(email)) {
        showNotification('Email already registered', true);
        isValid = false;
      }
      
      if (!validatePhone(phone)) {
        document.querySelector('.phone-error').style.display = 'block';
        isValid = false;
      }
      
      if (phoneExists(phone)) {
        showNotification('Phone number already registered', true);
        isValid = false;
      }
      
      if (!validatePassword(password)) {
        document.querySelector('.password-error').style.display = 'block';
        isValid = false;
      }
      
      if (password !== confirmPassword) {
        document.querySelector('.confirm-error').style.display = 'block';
        isValid = false;
      }
      
      if (!termsAgreed) {
        showNotification('You must agree to the terms and conditions', true);
        isValid = false;
      }
      
      if (!isValid) return;
      
      // Generate referral code
      const referralCode = generateReferralCode();
      
      // Create new user
      const newUser = {
        id: 'user_' + Date.now(),
        name,
        email,
        phone,
        password, // In a real app, this would be hashed
        balance: 0,
        investment: 0,
        referralCode,
        isAdmin: false,
        isOwner: false,
        referrals: [],
        transactions: [],
        createdAt: new Date()
      };
      
      // Check for referral parameter in URL
      const urlParams = new URLSearchParams(window.location.search);
      const referralParam = urlParams.get('ref');
      
      if (referralParam) {
        const referrer = users.find(u => u.referralCode === referralParam);
        if (referrer) {
          newUser.referredBy = referrer.id;
          referrer.referrals.push({
            userId: newUser.id,
            type: 'direct',
            date: new Date()
          });
        }
      }
      
      // Simulate signup process
      showNotification('Creating your account...');
      
      setTimeout(() => {
        // Add user to database
        users.push(newUser);
        currentUser = newUser;
        
        // Hide auth page, show app container
        authPage.style.display = 'none';
        appContainer.style.display = 'block';
        
        // Update user email in dashboard
        document.getElementById('userEmail').textContent = newUser.email;
        
        // Initialize platform functionality
        initPlatform();
        
        showNotification('Account created successfully! Welcome to our platform.');
      }, 2000);
    });
    
    // Initialize platform functionality
    function initPlatform() {
      if (!currentUser) return;
      
      // Navigation functionality
      const navLinks = document.querySelectorAll('nav a');
      const sections = document.querySelectorAll('main > section');
      const menuBtn = document.getElementById('menuBtn');
      const mainNav = document.getElementById('mainNav');
      const logoutBtn = document.getElementById('logoutBtn');
      const copyReferralBtn = document.getElementById('copyReferralBtn');
      const withdrawForm = document.getElementById('withdrawForm');
      const ownerForm = document.getElementById('ownerForm');
      const investBtn = document.getElementById('investBtn');
      
      // Update user dashboard
      updateDashboard();
      
      // Generate and display referral link
      const referralLink = generateReferralLink(currentUser.referralCode);
      document.getElementById('userReferralLink').textContent = referralLink;
      
      // Calculate referral stats
      updateReferralStats();
      
      // Set up plan selection
      setupPlanSelection();
      
      navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
          e.preventDefault();
          
          // Remove active class from all links
          navLinks.forEach(l => l.classList.remove('active'));
          
          // Add active class to clicked link
          this.classList.add('active');
          
          // Hide all sections
          sections.forEach(section => {
            section.style.display = 'none';
          });
          
          // Show target section
          const targetId = this.getAttribute('href');
          document.querySelector(targetId).style.display = 'block';
          
          // Close mobile menu
          mainNav.classList.remove('show');
          
          // Update specific sections if needed
          if (targetId === '#admin') {
            updateAdminDashboard();
          } else if (targetId === '#owner') {
            loadOwnerSettings();
          }
        });
      });
      
      // Mobile menu toggle
      if (menuBtn) {
        menuBtn.addEventListener('click', function() {
          mainNav.classList.toggle('show');
        });
      }
      
      // Logout functionality
      if (logoutBtn) {
        logoutBtn.addEventListener('click', function() {
          // Hide app container, show auth page
          appContainer.style.display = 'none';
          authPage.style.display = 'block';
          currentUser = null;
          showNotification('You have been logged out successfully.');
        });
      }
      
      // Copy referral link
      if (copyReferralBtn) {
        copyReferralBtn.addEventListener('click', function(e) {
          e.preventDefault();
          const link = document.getElementById('userReferralLink').textContent;
          const textArea = document.createElement('textarea');
          textArea.value = link;
          document.body.appendChild(textArea);
          textArea.select();
          document.execCommand('copy');
          document.body.removeChild(textArea);
          
          showNotification('Referral link copied to clipboard!');
        });
      }
      
      // Withdraw form submission
      if (withdrawForm) {
        withdrawForm.addEventListener('submit', function(e) {
          e.preventDefault();
          
          const amount = parseFloat(document.getElementById('withdrawAmount').value);
          const paymentMethod = document.getElementById('paymentMethod').value;
          const bankDetails = document.getElementById('bankDetails').value;
          
          if (amount < platformSettings.withdrawal.min) {
            showNotification(`Minimum withdrawal is ${platformSettings.currency}${platformSettings.withdrawal.min}`, true);
            return;
          }
          
          if (amount > currentUser.balance) {
            showNotification('Insufficient balance', true);
            return;
          }
          
          // Create withdrawal request
          const withdrawal = {
            id: 'withdraw_' + Date.now(),
            userId: currentUser.id,
            amount,
            fee: amount * (platformSettings.withdrawal.fee / 100),
            netAmount: amount - (amount * (platformSettings.withdrawal.fee / 100)),
            paymentMethod,
            bankDetails,
            status: 'pending',
            date: new Date()
          };
          
          pendingWithdrawals.push(withdrawal);
          
          // Add to transactions
          currentUser.transactions.push({
            type: 'withdrawal_request',
            amount: -amount,
            date: new Date(),
            description: 'Withdrawal request'
          });
          
          // Update balance
          currentUser.balance -= amount;
          
          showNotification('Withdrawal request submitted successfully!');
          this.reset();
          updateDashboard();
        });
      }
      
      // Owner settings form
      if (ownerForm && currentUser.isOwner) {
        ownerForm.addEventListener('submit', function(e) {
          e.preventDefault();
          
          // Update platform settings
          platformSettings.name = document.getElementById('platformNameInput').value;
          platformSettings.domain = document.getElementById('platformDomain').value;
          platformSettings.currency = document.getElementById('platformCurrency').value;
          
          platformSettings.owner = {
            name: document.getElementById('ownerName').value,
            email: document.getElementById('ownerEmail').value,
            phone: document.getElementById('ownerPhone').value
          };
          
          platformSettings.referral.direct = parseInt(document.getElementById('directReferralBonus').value);
          platformSettings.referral.indirect = parseInt(document.getElementById('indirectReferralBonus').value);
          
          platformSettings.withdrawal.fee = parseInt(document.getElementById('withdrawalFee').value);
          platformSettings.withdrawal.min = parseInt(document.getElementById('minWithdrawal').value);
          
          // Update platform name display
          document.getElementById('platformName').textContent = platformSettings.name;
          
          showNotification('Platform settings updated successfully!');
        });
      }
      
      // Initialize dashboard as active
      document.querySelector('#dashboard').style.display = 'block';
    }
    
    // Update user dashboard
    function updateDashboard() {
      if (!currentUser) return;
      
      // Update balances
      document.getElementById('totalBalance').textContent = `${platformSettings.currency}${currentUser.balance.toFixed(2)}`;
      document.getElementById('activeInvestment').textContent = `${platformSettings.currency}${currentUser.investment.toFixed(2)}`;
      document.getElementById('dailyIncome').textContent = `${platformSettings.currency}${calculateDailyIncome().toFixed(2)}`;
      document.getElementById('totalEarned').textContent = `${platformSettings.currency}${calculateTotalEarned().toFixed(2)}`;
      document.getElementById('availableBalance').textContent = `${platformSettings.currency}${currentUser.balance.toFixed(2)}`;
      
      // Update investment info
      updateInvestmentInfo();
      
      // Update transactions
      updateTransactions();
    }
    
    // Calculate daily income based on investment
    function calculateDailyIncome() {
      if (!currentUser || currentUser.investment <= 0) return 0;
      
      // Simple calculation - in a real app this would be more complex
      if (currentUser.investment >= 750) return 100; // Advanced plan
      if (currentUser.investment >= 500) return 75;  // Premium plan
      if (currentUser.investment >= 250) return 50;  // Basic plan
      if (currentUser.investment >= 100) return 25;  // Starter plan
      
      return 0;
    }
    
    // Calculate total earned from all transactions
    function calculateTotalEarned() {
      if (!currentUser) return 0;
      
      let total = 0;
      currentUser.transactions.forEach(tx => {
        if (tx.amount > 0) {
          total += tx.amount;
        }
      });
      
      return total;
    }
    
    // Update investment information
    function updateInvestmentInfo() {
      if (!currentUser) return;
      
      if (currentUser.investment <= 0) {
        document.getElementById('currentPlan').textContent = 'None';
        document.getElementById('planStartDate').textContent = '-';
        document.getElementById('daysRemaining').textContent = '-';
        document.getElementById('totalReturns').textContent = `${platformSettings.currency}0`;
        document.getElementById('estimatedCompletion').textContent = '-';
        return;
      }
      
      // Simple implementation - in a real app this would use actual dates
      let planName = '';
      let dailyIncome = 0;
      let duration = 20; // days
      
      if (currentUser.investment >= 750) {
        planName = 'Advanced (R750)';
        dailyIncome = 100;
      } else if (currentUser.investment >= 500) {
        planName = 'Premium (R500)';
        dailyIncome = 75;
      } else if (currentUser.investment >= 250) {
        planName = 'Basic (R250)';
        dailyIncome = 50;
      } else if (currentUser.investment >= 100) {
        planName = 'Starter (R100)';
        dailyIncome = 25;
      }
      
      document.getElementById('currentPlan').textContent = planName;
      document.getElementById('planStartDate').textContent = new Date().toLocaleDateString();
      document.getElementById('daysRemaining').textContent = duration;
      document.getElementById('totalReturns').textContent = `${platformSettings.currency}${(dailyIncome * duration).toFixed(2)}`;
      
      const completionDate = new Date();
      completionDate.setDate(completionDate.getDate() + duration);
      document.getElementById('estimatedCompletion').textContent = completionDate.toLocaleDateString();
    }
    
    // Update transactions table
    function updateTransactions() {
      if (!currentUser) return;
      
      const tbody = document.querySelector('#transactionsTable tbody');
      tbody.innerHTML = '';
      
      // Sort transactions by date (newest first)
      const sortedTransactions = [...currentUser.transactions].sort((a, b) => new Date(b.date) - new Date(a.date));
      
      // Show only the last 5 transactions
      const recentTransactions = sortedTransactions.slice(0, 5);
      
      recentTransactions.forEach(tx => {
        const row = document.createElement('tr');
        
        const dateCell = document.createElement('td');
        dateCell.textContent = new Date(tx.date).toLocaleDateString();
        
        const descCell = document.createElement('td');
        descCell.textContent = tx.description || tx.type.replace('_', ' ');
        
        const amountCell = document.createElement('td');
        amountCell.textContent = `${tx.amount > 0 ? '+' : ''}${platformSettings.currency}${tx.amount.toFixed(2)}`;
        amountCell.style.color = tx.amount > 0 ? '#4caf50' : '#e53935';
        
        row.appendChild(dateCell);
        row.appendChild(descCell);
        row.appendChild(amountCell);
        
        tbody.appendChild(row);
      });
    }
    
    // Update referral stats
    function updateReferralStats() {
      if (!currentUser) return;
      
      const directReferrals = currentUser.referrals.filter(r => r.type === 'direct').length;
      const indirectReferrals = currentUser.referrals.filter(r => r.type === 'indirect').length;
      
      // Calculate referral earnings (25% of direct referrals' deposits, 5% of indirect)
      let earnings = 0;
      currentUser.referrals.forEach(ref => {
        const referredUser = users.find(u => u.id === ref.userId);
        if (referredUser) {
          const depositTx = referredUser.transactions.find(tx => tx.type === 'deposit');
          if (depositTx) {
            earnings += depositTx.amount * (ref.type === 'direct' ? 
              platformSettings.referral.direct / 100 : 
              platformSettings.referral.indirect / 100);
          }
        }
      });
      
      document.getElementById('directReferrals').textContent = directReferrals;
      document.getElementById('indirectReferrals').textContent = indirectReferrals;
      document.getElementById('referralEarnings').textContent = `${platformSettings.currency}${earnings.toFixed(2)}`;
    }
    
    // Set up plan selection
    function setupPlanSelection() {
      const planCards = document.querySelectorAll('.plan-card');
      
      planCards.forEach(card => {
        card.addEventListener('click', function() {
          // Remove selected class from all cards
          planCards.forEach(c => c.classList.remove('selected'));
          
          // Add selected class to clicked card
          this.classList.add('selected');
        });
      });
      
      // Invest button
      const investBtn = document.getElementById('investBtn');
      if (investBtn) {
        investBtn.addEventListener('click', function() {
          const selectedCard = document.querySelector('.plan-card.selected');
          if (!selectedCard) {
            showNotification('Please select an investment plan', true);
            return;
          }
          
          const plan = selectedCard.dataset.plan;
          let amount = 0;
          
          switch (plan) {
            case 'starter': amount = 100; break;
            case 'basic': amount = 250; break;
            case 'premium': amount = 500; break;
            case 'advanced': amount = 750; break;
          }
          
          if (currentUser.balance < amount) {
            showNotification('Insufficient balance. Please recharge first.', true);
            return;
          }
          
          // Deduct investment amount
          currentUser.balance -= amount;
          currentUser.investment = amount;
          
          // Add transaction
          currentUser.transactions.push({
            type: 'investment',
            amount: -amount,
            date: new Date(),
            description: `Invested in ${plan} plan`
          });
          
          showNotification(`Successfully invested ${platformSettings.currency}${amount} in ${plan} plan`);
          updateDashboard();
        });
      }
    }
    
    // Update admin dashboard
    function updateAdminDashboard() {
      if (!currentUser || (!currentUser.isAdmin && !currentUser.isOwner)) return;
      
      // Update stats
      document.getElementById('totalUsers').textContent = users.length;
      
      const totalDeposits = users.reduce((sum, user) => {
        return sum + user.transactions
          .filter(tx => tx.type === 'deposit')
          .reduce((userSum, tx) => userSum + tx.amount, 0);
      }, 0);
      
      document.getElementById('totalDeposits').textContent = `${platformSettings.currency}${totalDeposits.toFixed(2)}`;
      
      const totalWithdrawals = pendingWithdrawals
        .filter(w => w.status === 'completed')
        .reduce((sum, w) => sum + w.amount, 0);
      
      document.getElementById('totalWithdrawals').textContent = `${platformSettings.currency}${totalWithdrawals.toFixed(2)}`;
      
      document.getElementById('pendingWithdrawals').textContent = pendingWithdrawals.filter(w => w.status === 'pending').length;
      
      // Update pending deposits table
      const depositsTbody = document.querySelector('#pendingDepositsTable tbody');
      depositsTbody.innerHTML = '';
      
      pendingDeposits.forEach(deposit => {
        const user = users.find(u => u.id === deposit.userId);
        if (!user) return;
        
        const row = document.createElement('tr');
        
        const emailCell = document.createElement('td');
        emailCell.textContent = user.email;
        
        const amountCell = document.createElement('td');
        amountCell.textContent = `${platformSettings.currency}${deposit.amount.toFixed(2)}`;
        
        const proofCell = document.createElement('td');
        const proofLink = document.createElement('a');
        proofLink.href = '#';
        proofLink.textContent = 'View';
        proofLink.style.color = 'var(--primary)';
        proofCell.appendChild(proofLink);
        
        const actionCell = document.createElement('td');
        const approveBtn = document.createElement('button');
        approveBtn.className = 'btn btn-success btn-sm';
        approveBtn.textContent = 'Approve';
        approveBtn.addEventListener('click', () => approveDeposit(deposit.id));
        actionCell.appendChild(approveBtn);
        
        row.appendChild(emailCell);
        row.appendChild(amountCell);
        row.appendChild(proofCell);
        row.appendChild(actionCell);
        
        depositsTbody.appendChild(row);
      });
      
      // Update pending withdrawals table
      const withdrawalsTbody = document.querySelector('#pendingWithdrawalsTable tbody');
      withdrawalsTbody.innerHTML = '';
      
      pendingWithdrawals
        .filter(w => w.status === 'pending')
        .forEach(withdrawal => {
          const user = users.find(u => u.id === withdrawal.userId);
          if (!user) return;
          
          const row = document.createElement('tr');
          
          const emailCell = document.createElement('td');
          emailCell.textContent = user.email;
          
          const amountCell = document.createElement('td');
          amountCell.textContent = `${platformSettings.currency}${withdrawal.amount.toFixed(2)}`;
          
          const walletCell = document.createElement('td');
          walletCell.textContent = withdrawal.bankDetails;
          
          const actionCell = document.createElement('td');
          const approveBtn = document.createElement('button');
          approveBtn.className = 'btn btn-danger btn-sm';
          approveBtn.textContent = 'Mark Paid';
          approveBtn.addEventListener('click', () => approveWithdrawal(withdrawal.id));
          actionCell.appendChild(approveBtn);
          
          row.appendChild(emailCell);
          row.appendChild(amountCell);
          row.appendChild(walletCell);
          row.appendChild(actionCell);
          
          withdrawalsTbody.appendChild(row);
        });
      
      // Update all users table
      const usersTbody = document.querySelector('#allUsersTable tbody');
      usersTbody.innerHTML = '';
      
      users.forEach(user => {
        if (user.isAdmin || user.isOwner) return; // Skip admin/owner from listing
        
        const row = document.createElement('tr');
        
        const emailCell = document.createElement('td');
        emailCell.textContent = user.email;
        
        const balanceCell = document.createElement('td');
        balanceCell.textContent = `${platformSettings.currency}${user.balance.toFixed(2)}`;
        
        const planCell = document.createElement('td');
        planCell.textContent = user.investment > 0 ? `${platformSettings.currency}${user.investment.toFixed(2)}` : 'None';
        
        const earnedCell = document.createElement('td');
        earnedCell.textContent = `${platformSettings.currency}${calculateTotalEarnedForUser(user).toFixed(2)}`;
        
        row.appendChild(emailCell);
        row.appendChild(balanceCell);
        row.appendChild(planCell);
        row.appendChild(earnedCell);
        
        usersTbody.appendChild(row);
      });
    }
    
    // Calculate total earned for a specific user
    function calculateTotalEarnedForUser(user) {
      if (!user) return 0;
      
      let total = 0;
      user.transactions.forEach(tx => {
        if (tx.amount > 0) {
          total += tx.amount;
        }
      });
      
      return total;
    }
    
    // Approve deposit
    function approveDeposit(depositId) {
      const depositIndex = pendingDeposits.findIndex(d => d.id === depositId);
      if (depositIndex === -1) return;
      
      const deposit = pendingDeposits[depositIndex];
      const user = users.find(u => u.id === deposit.userId);
      if (!user) return;
      
      // Add to user balance
      user.balance += deposit.amount;
      
      // Add transaction
      user.transactions.push({
        type: 'deposit',
        amount: deposit.amount,
        date: new Date(),
        description: 'Deposit approved'
      });
      
      // Check if this user was referred by someone
      if (user.referredBy) {
        const referrer = users.find(u => u.id === user.referredBy);
        if (referrer) {
          // Add referral bonus to referrer
          const bonusAmount = deposit.amount * (platformSettings.referral.direct / 100);
          referrer.balance += bonusAmount;
          
          referrer.transactions.push({
            type: 'referral_bonus',
            amount: bonusAmount,
            date: new Date(),
            description: `Direct referral bonus from ${user.email}`
          });
          
          // Check if referrer was referred by someone (indirect referral)
          if (referrer.referredBy) {
            const indirectReferrer = users.find(u => u.id === referrer.referredBy);
            if (indirectReferrer) {
              const indirectBonus = deposit.amount * (platformSettings.referral.indirect / 100);
              indirectReferrer.balance += indirectBonus;
              
              indirectReferrer.transactions.push({
                type: 'referral_bonus',
                amount: indirectBonus,
                date: new Date(),
                description: `Indirect referral bonus from ${user.email}`
              });
              
              // Add to indirect referrals
              indirectReferrer.referrals.push({
                userId: user.id,
                type: 'indirect',
                date: new Date()
              });
            }
          }
        }
      }
      
      // Remove from pending deposits
      pendingDeposits.splice(depositIndex, 1);
      
      showNotification('Deposit approved successfully!');
      updateAdminDashboard();
      
      // If the current user is the one who got the deposit, update their dashboard
      if (currentUser.id === user.id) {
        updateDashboard();
        updateReferralStats();
      }
    }
    
    // Approve withdrawal
    function approveWithdrawal(withdrawalId) {
      const withdrawalIndex = pendingWithdrawals.findIndex(w => w.id === withdrawalId);
      if (withdrawalIndex === -1) return;
      
      // Mark as completed
      pendingWithdrawals[withdrawalIndex].status = 'completed';
      
      showNotification('Withdrawal marked as paid!');
      updateAdminDashboard();
    }
    
    // Load owner settings
    function loadOwnerSettings() {
      if (!currentUser || !currentUser.isOwner) return;
      
      document.getElementById('platformNameInput').value = platformSettings.name;
      document.getElementById('platformDomain').value = platformSettings.domain;
      document.getElementById('platformCurrency').value = platformSettings.currency;
      
      document.getElementById('ownerName').value = platformSettings.owner.name;
      document.getElementById('ownerEmail').value = platformSettings.owner.email;
      document.getElementById('ownerPhone').value = platformSettings.owner.phone;
      
      document.getElementById('directReferralBonus').value = platformSettings.referral.direct;
      document.getElementById('indirectReferralBonus').value = platformSettings.referral.indirect;
      
      document.getElementById('withdrawalFee').value = platformSettings.withdrawal.fee;
      document.getElementById('minWithdrawal').value = platformSettings.withdrawal.min;
    }
    
    // Initialize with a sample deposit for testing
    pendingDeposits.push({
      id: 'deposit_001',
      userId: 'admin_001',
      amount: 1000,
      proof: 'sample_proof.jpg',
      date: new Date()
    });
    
    // Initialize with a sample withdrawal for testing
    pendingWithdrawals.push({
      id: 'withdraw_001',
      userId: 'admin_001',
      amount: 500,
      fee: 60,
      netAmount: 440,
      paymentMethod: 'bank',
      bankDetails: 'Capitec - 1234567890',
      status: 'pending',
      date: new Date()
    });
    
    // Initialize with some sample users for testing
    users.push({
      id: 'user_001',
      name: 'John Doe',
      email: 'john.doe@example.com',
      phone: '+27 123 456 7890',
      password: 'User@1234',
      balance: 500,
      investment: 250,
      referralCode: 'JOHNDOE',
      isAdmin: false,
      isOwner: false,
      referredBy: 'admin_001',
      referrals: [],
      transactions: [
        { type: 'deposit', amount: 500, date: new Date(), description: 'Initial deposit' },
        { type: 'investment', amount: -250, date: new Date(), description: 'Invested in Basic plan' }
      ],
      createdAt: new Date()
    });
    
    users.push({
      id: 'user_002',
      name: 'Jane Smith',
      email: 'jane.smith@example.com',
      phone: '+27 987 654 3210',
      password: 'User@1234',
      balance: 1000,
      investment: 500,
      referralCode: 'JANESMITH',
      isAdmin: false,
      isOwner: false,
      referredBy: 'user_001',
      referrals: [],
      transactions: [
        { type: 'deposit', amount: 1000, date: new Date(), description: 'Initial deposit' },
        { type: 'investment', amount: -500, date: new Date(), description: 'Invested in Premium plan' }
      ],
      createdAt: new Date()
    });
    
    // Add these users to the admin's referrals
    adminUser.referrals.push({
      userId: 'user_001',
      type: 'direct',
      date: new Date()
    });
    
    adminUser.referrals.push({
      userId: 'user_002',
      type: 'indirect',
      date: new Date()
    });