export default [
	{
		path: '/user',
		layout: false,
		routes: [
			{
				path: '/user/login',
				layout: false,
				name: 'login',
				component: './user/Login',
			},
			{
				path: '/user',
				redirect: '/user/login',
			},
		],
	},

	///////////////////////////////////
	// DEFAULT MENU
	{
		path: '/dashboard',
		name: 'Dashboard',
		component: './TrangChu',
		icon: 'HomeOutlined',
	},
	{
		path: '/gioi-thieu',
		name: 'About',
		component: './TienIch/GioiThieu',
		hideInMenu: true,
	},
	{
		path: '/random-user',
		name: 'RandomUser',
		component: './RandomUser',
		icon: 'ArrowsAltOutlined',
	},
	{
		path: '/todo-list',
		name: 'TodoList',
		icon: 'OrderedListOutlined',
		component: './TodoList',
	},
	// {
	// 	path: 'Bai1',
	// 	name: 'Bai1',
	// 	icon: 'OrderedListOutlined',
	// 	component: './Bai1',
	// },
	// {
	// 	path: 'donhang',
	// 	name: 'Donhang',
	// 	icon: 'OrderedListOutlined',
	// 	component: './quanlydonhang',
	// },
	// {
	// 	path: 'sanpham',
	// 	name: 'Sanpham',
	// 	icon: 'OrderedListOutlined',
	// 	component: './quanlysanpham',
	// },
	// {
	// 	path: 'th01b1',
	// 	name: 'TH01_B1',
	// 	icon: 'OrderedListOutlined',
	// 	component: './TH01_B1',
	// },
	// {
	// 	path: 'th01b2',
	// 	name: 'TH01_B2',
	// 	icon: 'OrderedListOutlined',
	// 	component: './TH01_B2',
	// },
	
	// {
	// 	path: 'th02b1',
	// 	name: 'Bai1',
	// 	icon: 'OrderedListOutlined',
	// 	component: './TH02_B1',
	// },
	// {
	// 	path: 'th02b2',
	// 	name: 'Bai2',
	// 	icon: 'OrderedListOutlined',
	// 	component: './TH02_B2',
	// },
	// DANH MUC HE THONG
	// {
	// 	name: 'DanhMuc',
	// 	path: '/danh-muc',
	// 	icon: 'copy',
	// 	routes: [
	// 		{
	// 			name: 'ChucVu',
	// 			path: 'chuc-vu',
	// 			component: './DanhMuc/ChucVu',
	// 		},
	// 	],
	// },
	// {
	// 	path: 'th03',
	// 	name: 'TH03',
	// 	icon: 'OrderedListOutlined',
	// 	component: './TH03',
	// },
	// {
	// 	path: 'th04',
	// 	name: 'TH04',
	// 	icon: 'OrderedListOutlined',
	// 	component: './TH04',
	// },
	// {
	// 	path: 'th05',
	// 	name: 'TH05',
	// 	icon: 'OrderedListOutlined',
	// 	component: './TH05',
	// },
	// {
	// 	path: '/TH06/User',
	// 	name: 'user',
	// 	icon: 'OrderedListOutlined',
	// 	component: './TH06/User',
	// },
	// {
	// 	path: '/TH06/Admin',
	// 	name: 'admin',
	// 	icon: 'OrderedListOutlined',
	// 	component: './TH06/Admin',
	// },
	{
		path: '/th07',
		name: 'TH07',
		icon: 'OrderedListOutlined',
		component: './TH07',
	},
	{
		path: '/th08',
		name: 'TH08',
		icon: 'OrderedListOutlined',
		component: './TH08',
	},
	{
		path: '/th09',
		name: 'TH09',
		icon: 'OrderedListOutlined',
		component: './TH09',
	},
	{
		path: '/notification',
		routes: [
			{
				path: './subscribe',
				exact: true,
				component: './ThongBao/Subscribe',
			},
			{
				path: './check',
				exact: true,
				component: './ThongBao/Check',
			},
			{
				path: './',
				exact: true,
				component: './ThongBao/NotifOneSignal',
			},
		],
		layout: false,
		hideInMenu: true,
	},
	{
		path: '/',
	},
	{
		path: '/403',
		component: './exception/403/403Page',
		layout: false,
	},
	{
		path: '/hold-on',
		component: './exception/DangCapNhat',
		layout: false,
	},
	{
		component: './exception/404',
	},
];
